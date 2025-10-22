import { ObjectId } from 'mongodb'

export enum Vacunas {
  Pfizer = 'Pfizer',
  Moderna = 'Moderna',
  AstraZeneca = 'AstraZeneca',
  Janssen = 'Janssen',
  Sinomarph = 'Sinomarph'
}

export interface Vacuna {
  _id: ObjectId
  fecha: Date
  cedula: number
  vacuna: Vacunas
  vacunador: string
  lugar: string
}

export interface Usuario {
  _id: ObjectId
  nombre: string
  apellido: string
  foto: File
  cedula: number
  telefono: number
  clave: string
  vacunas: Vacuna[]
}

export type FuncError<T> = (dato: T) => false | { error: string }
