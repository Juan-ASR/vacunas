import bycript from 'bcrypt'
import { Router } from 'express'
import { ObjectId } from 'mongodb'
import multer from 'multer'
import { colUsuarios } from '../index'
import { Usuario } from '../types'
import { validarCedula, validarClave, validarCuerpo, validarFoto, validarNombreApellido, validarTelefono } from '../utils/validaciones'

const subir = multer({ limits: { fileSize: 15 * 1024 * 1024 } })

const personas = Router()

personas.get('/', async (_: any, res: any) => {
  const resultado = await colUsuarios.find().toArray()
  res.json({ message: resultado })
})

// Obtener un usuario por ID o cédula
personas.get('/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params
    let resultado: Usuario | null = null

    // caso 1: si es un ObjectId válido
    if (ObjectId.isValid(id)) {
      resultado = await colUsuarios.findOne({ _id: new ObjectId(id) })
    }

    // caso 2: si no es ObjectId válido, intentamos como cédula numérica
    if (resultado == null && !isNaN(Number(id))) {
      const cedula = Number(id)
      resultado = await colUsuarios.findOne({ cedula })
    }

    if (resultado == null) {
      return res.status(404).json({ message: 'Usuario no encontrado' })
    }

    res.json({ message: resultado })
  } catch (error) {
    console.error('Error al obtener usuario:', error)
    res.status(500).json({ message: 'Error interno del servidor' })
  }
})

personas.post('/', subir.single('foto'), async (req, res) => {
  try {
    const body = req.body
    validarCuerpo(body, false)

    const cedula = await validarCedula(body.cedula, false)
    const nombre = validarNombreApellido('nombre', body.nombre)
    const apellido = validarNombreApellido('apellido', body.apellido)
    const foto = validarFoto(req.file)
    const telefono = validarTelefono(body.telefono)
    const clave = validarClave(body.clave)
    const _id = new ObjectId()

    const sal = await bycript.genSalt(12)
    const claveHash = await bycript.hash(clave, sal)

    const nuevoUsuario: Usuario = {
      _id,
      nombre,
      apellido,
      foto,
      cedula,
      telefono,
      clave: claveHash,
      vacunas: []
    }

    const resultado = await colUsuarios.insertOne(nuevoUsuario)
    return res.json({ ...nuevoUsuario, _id: resultado.insertedId.toString() })
  } catch (error) {
    const e = error as Error
    if (e.message.startsWith('{')) {
      const objetoError = JSON.parse(e.message)
      return res.status(objetoError.codigo).json(objetoError.mensaje)
    }
    return res.status(500).json({ error: 'Error interno en el servidor' })
  }
})

personas.put('/:id', async (req: any, res: any) => {
  // encierra las validacion en un try catch
  try {
    const { id: _id } = req.params
    if (!ObjectId.isValid(_id)) {
      return res.status(400).json('ID de usuario inválido')
    }

    validarCuerpo(req.body, false)
    const { telefono, cedula } = req.body
    let { nombre, apellido, foto, clave, claveNueva, claveActual } = req.body

    // se sanitizan
    nombre = nombre.trim()
    apellido = apellido.trim()
    foto = foto.trim()
    clave = clave.trim()
    claveNueva = claveNueva.trim()
    claveActual = claveActual.trim()

    // verificar si los string tienen una logitud mayor a 0
    if (nombre.length === 0 || apellido.length === 0 || foto.length === 0 || clave.length === 0 || claveNueva.length === 0 || claveActual.length === 0) {
      return res.status(400).json({ error: 'El cuerpo de la solicitud es inválido' })
    }

    // sanitizar los string
    nombre = nombre.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    apellido = apellido.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    foto = foto.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    clave = clave.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    claveNueva = claveNueva.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    claveActual = claveActual.replace(/</g, '&lt;').replace(/>/g, '&gt;')

    // verificar si las anteriores propiedades existen (son diferentes a null)
    // la cedula debe ser mayor a 0 y tener una longitud entre 5 y 10
    await validarCedula(cedula, true)

    // para nombre, apellido solo se permite letras y espacios
    validarNombreApellido('nombre', nombre)
    validarNombreApellido('apellido', apellido)

    // verificar si la foto es una URL valida
    validarFoto(foto)
    // verificar si la clave tiene al menos 6 caracteres
    validarClave(clave)
    validarClave(claveNueva)
    validarClave(claveActual)

    // que si los strings no puedan tener 2 espacios seguidos, excepto en la clave
    // borra el espacio adicional, no lanza error
    nombre = nombre.replace(/\s{2,}/g, ' ')
    apellido = apellido.replace(/\s{2,}/g, ' ')
    foto = foto.replace(/\s{2,}/g, ' ')

    // telefono debe ser mayor a 0, y tener una logitud exacta de 10
    validarTelefono(telefono)

    // Verificar duplicidad de cédula
    const existente = await colUsuarios.findOne({ cedula, _id: { $ne: new ObjectId(_id) } }) // $ne es para que no tome en cuenta el mismo usuario y $ne significa "no igual" que es un comando de MongoDB
    if (existente != null) {
      return res.status(400).json({ error: 'La cédula ya está registrada' })
    }
    // Verificar si el usuario existe
    const usuario = await colUsuarios.findOne({ _id: new ObjectId(_id) })
    if (usuario == null) {
      return res.status(404).json('Usuario no encontrado')
    }

    // verificar si la clave anterior es la misma que la que esta en la base de datos
    const usuarioExistente = await colUsuarios.findOne({ _id: new ObjectId(_id) })
    if (usuarioExistente == null || usuarioExistente.clave !== claveActual) {
      return res.status(404).json('Usuario no encontrado')
    }

    // Actualizar usuario
    const usuarioActualizado: Omit<Usuario, '_id' | 'vacunas'> = { // Omit<Usuario, '_id' | 'vacunas'> para no incluir _id ni vacunas en la actualización
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      foto,
      cedula,
      telefono,
      clave: claveNueva
    }

    await colUsuarios.updateOne({ _id: new ObjectId(_id) }, { $set: usuarioActualizado })
    return res.status(200).json('Usuario actualizado correctamente')
  } catch (error) {
    console.error('Error al actualizar usuario:', error)
    return res.status(500).json('Error interno del servidor')
  }
})

personas.delete('/:id', async (req: any, res: any) => {
  try {
    const { id: _id } = req.params
    if (!ObjectId.isValid(_id)) {
      return res.status(400).json('ID de usuario inválido')
    }

    // Verificar si el usuario existe
    const usuario = await colUsuarios.findOne({ _id: new ObjectId(_id) })
    if (usuario == null) {
      return res.status(404).json('Usuario no encontrado')
    }

    const resultado = await colUsuarios.deleteOne({ _id: new ObjectId(_id) })

    if (resultado.deletedCount === 0) {
      return res.status(404).json('Usuario no encontrado')
    }

    return res.status(200).json('Usuario eliminado correctamente')
  } catch (error) {
    console.error('Error al eliminar usuario:', error)
    return res.status(500).json('Error interno del servidor')
  }
})

export default personas
