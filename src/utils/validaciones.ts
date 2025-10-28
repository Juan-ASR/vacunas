import { colUsuarios } from '../index'
// Error intencional
export function resError (codigo: number, mensaje: string): never {
  throw new Error(JSON.stringify({ codigo, mensaje }))
}

export function validarCuerpo (cuerpo: unknown, debeSerArray: boolean): void | never {
  if (cuerpo == null) {
    resError(400, 'Falta un cuerpo en la petición')
  }

  if (typeof cuerpo !== 'object') {
    resError(400, 'El cuerpo de la peticion no es valido') // pregunto si es [] o {}
  }

  if (debeSerArray && !Array.isArray(cuerpo)) { // error si necesito un [] pero recibo un {}
    resError(400, 'El cuerpo de la solicitud debe ser un objeto')
  }

  if (!debeSerArray && Array.isArray(cuerpo)) { // error si necesito un {} pero recibo un []
    resError(400, 'El cuerpo de la solicitud deber ser un arreglo')
  }
}

export function validarNombreApellido (propiedad: string, valor: unknown): never | string {
  if (valor == null) {
    resError(400, `Falta el ${propiedad} en el cuerpo de la solicitud`)
  }

  if (typeof valor !== 'string') {
    resError(400, `El ${propiedad} debe ser una cadena de texto`)
  }

  let valor2 = valor.trim()
  valor2 = valor2.replace(/\s{2,}/g, ' ')

  if (valor2.length < 3 || valor2.length > 50) {
    resError(400, 'El nombre debe tener entre 3 y 50 caracteres')
  }

  valor2 = valor2.replace(/</g, '&lt;').replace(/>/g, '&gt;')

  return valor2
}

export function validarFoto (foto: unknown): never | File {
  if (foto == null) {
    resError(400, 'Falta la foto en el cuerpo de la solicitud')
  }

  return foto as File
}

export async function validarCedula (cedula: unknown, deberiaExistir: boolean): never | Promise<number> {
  if (cedula == null) {
    resError(400, 'Falta la cédula en el cuerpo de la solicitud')
  }

  const cedulaNumerica = Number(cedula)

  if (typeof cedulaNumerica !== 'number' || Number.isNaN(cedulaNumerica) || !Number.isInteger(cedulaNumerica)) {
    resError(400, 'La cédula debe ser un número entero')
  }

  if (cedulaNumerica <= 0 || cedulaNumerica.toString().length < 5 || cedulaNumerica.toString().length > 10) {
    resError(400, 'La cédula debe ser un número positivo de entre 5 y 10 dígitos')
  }

  const existe = await existeCedula(cedulaNumerica)

  if (existe && !deberiaExistir) {
    resError(400, 'La cédula ya está registrada')
  }

  if (!existe && deberiaExistir) {
    resError(400, 'La cédula no está registrada')
  }

  return cedulaNumerica
}

async function existeCedula (cedula: number): Promise<boolean> | never {
  const cedulaExistente = await colUsuarios.findOne({ cedula })
  return cedulaExistente != null
}

export function validarTelefono (telefono: unknown): never | number {
  if (telefono == null) {
    resError(400, 'Falta el teléfono en el cuerpo de la solicitud')
  }

  const teleonoNumerico = Number(telefono)

  if (typeof teleonoNumerico !== 'number' || !Number.isInteger(teleonoNumerico)) {
    resError(400, 'El teléfono debe ser un número entero')
  }

  if (teleonoNumerico <= 0 || teleonoNumerico.toString().length !== 10) {
    resError(400, 'El teléfono debe ser un número positivo de 10 dígitos')
  }

  return teleonoNumerico
}

export function validarClave (clave: unknown): never | string {
  if (clave == null) {
    resError(400, 'Falta la clave en el cuerpo de la solicitud')
  }

  if (typeof clave !== 'string') {
    resError(400, 'La clave debe ser una cadena de texto')
  }

  let claveModificable = clave.trim()

  if (claveModificable.length < 6 || claveModificable.length > 20) {
    resError(400, 'La clave debe tener entre 6 y 20 caracteres')
  }

  claveModificable = claveModificable.replace(/</g, '&lt;').replace(/>/g, '&gt;')

  return claveModificable
}

export function validarCoincidenciaClaves (clave: string, claveConfirmacion: string): void | never {
  if (clave !== claveConfirmacion) {
    resError(401, 'La clave y la confirmación de la clave no coinciden')
  }
}
