import bcript from 'bcrypt'
import { Router } from 'express'
import { ObjectId } from 'mongodb'
import multer from 'multer'
import { colUsuarios } from '../index'
import { Usuario } from '../types'
import { validarCedula, validarClave, validarCuerpo, validarFoto, validarNombreApellido, validarTelefono } from '../utils/validaciones'

const subir = multer({ limits: { fileSize: 15 * 1024 * 1024 } })

const personas = Router()

personas.get('/', async (_: any, res: any) => {
  const resultado = await colUsuarios.find({}, { projection: { vacunas: false, clave: false, foto: false } }).toArray()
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
      resultado = await colUsuarios.findOne({ cedula }, { projection: { clave: false } })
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

    const sal = await bcript.genSalt(12)
    const claveHash = await bcript.hash(clave, sal)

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

personas.put('/:id', subir.single('foto'), async (req: any, res: any) => {
  // encierra las validacion en un try catch
  try {
    const { id: _id } = req.params
    if (!ObjectId.isValid(_id)) {
      return res.status(400).json('ID de usuario inválido')
    }

    validarCuerpo(req.body, false)
    const { telefono, cedula } = req.body
    const { nombre, apellido, clave, claveNueva } = req.body

    await validarCedula(cedula, true)
    validarNombreApellido('nombre', nombre)
    validarNombreApellido('apellido', apellido)
    validarFoto(req.file)
    validarClave(clave)
    validarClave(claveNueva)
    validarTelefono(telefono)

    // verificar si la clave anterior es la misma que la que esta en la base de datos
    const usuarioExistente = await colUsuarios.findOne({ _id: new ObjectId(_id) }) as Usuario
    if (usuarioExistente == null) {
      return res.status(404).json('Usuario no encontrado')
    }

    const esValidaAnterior = await bcript.compare(clave, usuarioExistente.clave)
    if (!esValidaAnterior) {
      return res.status(400).json('La clave actual es incorrecta')
    }

    const sal = await bcript.genSalt(10)
    const claveNuevaHash = await bcript.hash(claveNueva, sal)

    // Actualizar usuario
    const usuarioActualizado: Omit<Usuario, '_id' | 'vacunas'> = { // Omit<Usuario, '_id' | 'vacunas'> para no incluir _id ni vacunas en la actualización
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      foto: req.file,
      cedula,
      telefono,
      clave: claveNuevaHash
    }
    const result = await colUsuarios.updateOne({ _id: usuarioExistente._id }, { $set: usuarioActualizado })

    if (result.modifiedCount === 0) {
      return res.status(400).json('Usuario no actualizado')
    }

    return res.status(200).json('Usuario actualizado')
  } catch (error) {
    console.log(error)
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
    const usuario = await colUsuarios.findOne({ _id: new ObjectId(_id) }, { projection: { clave: false } }) as Usuario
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
