import bycrypt from 'bcrypt'
import { Router } from 'express'
import { colUsuarios } from '../index'
import { Usuario } from '../types'
import { resError, validarCedula, validarClave, validarCuerpo } from '../utils/validaciones'

const login = Router()

login.post('/', async (req, res) => {
  try {
    const body = req.body
    validarCuerpo(body, false)
    console.log('prueba')
    const cedula = await validarCedula(body.cedula, true)
    const clave = validarClave(body.clave)

    const posibleUsuario: Usuario | null = await colUsuarios.findOne({ cedula })

    if (posibleUsuario == null) {
      resError(404, 'Usuario no encontrado')
    }

    const esValida = await bycrypt.compare(clave, posibleUsuario.clave)

    if (!esValida) {
      resError(401, 'Clave incorrecta')
    }

    res.json({
      message: 'Bienvenido',
      info: {
        ...posibleUsuario,
        _id: posibleUsuario._id.toString(),
        nombre: posibleUsuario.nombre,
        apellido: posibleUsuario.apellido,
        cedula: posibleUsuario.cedula,
        telefono: posibleUsuario.telefono,
        foto: posibleUsuario.foto,
        vacunas: posibleUsuario.vacunas
      }
    })
  } catch (error) {
    console.log(error)
    const e = error as Error
    if (e.message.startsWith('{')) {
      const objetoError = JSON.parse(e.message)
      return res.status(objetoError.codigo).json(objetoError.mensaje)
    }
    return res.status(500).json({ mensaje: 'Error en el servidor' })
  }
})

export default login
