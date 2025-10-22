import cors from 'cors'
import dotenv from 'dotenv'
import express, { json } from 'express'
import { Collection, Db, MongoClient } from 'mongodb'
import morgan from 'morgan'
import login from './routes/login'
import usuarios from './routes/usuarios'
import vacunas from './routes/vacunas'
import { Usuario, Vacuna } from './types'

dotenv.config()

const uri = process.env.MONGO_URI as string
const cliente = new MongoClient(uri)
let db: Db
export let colUsuarios: Collection<Usuario>
export let colVacunas: Collection<Vacuna>

const app = express()
app.use(cors())
app.use(json())
// let formato = ''
app.use(morgan('combined'))
// app.use(vocalesUri)
// app.use(moostrarRuta)
// app.use(sapo)
app.use('/api/usuarios', usuarios)
app.use('/api/vacunas', vacunas)
app.use('/api/login', login)
// app.use(revisarCuerpo)

// function revisarCuerpo (req: Request, res: Response, next: NextFunction): void {
//   let cuerpo = ''

//   req.clone('data', (chunk: Buffer) => {
//     cuerpo += chunk.toString()
//   })

//   req.clone('end', () => {
//     if (cuerpo.lenght > 0) {
//       try {
//         req.body = JSON.parse(cuerpo)
//       } catch (error) {
//         return res.status(400).json({ error: 'Cuerpo de la petición inválido' })
//       }
//     }
//   })
// }

// function sapo (req: Request, res: Response, next: NextFunction): void {
//   console.log(`Alguien entró a la ruta ${req.url} con método ${req.method}`)
//   console.log('Sapo')
//   next()
// }

// middleware morgan

// function vocalesUri (req: Request, res: Response, next: NextFunction): void {
//   const uri = req.url.toLowerCase()
//   const vocales = uri.match(/[aeiou]/g)
//   if (vocales != null) {
//     console.log(`La URI tiene ${vocales.length} vocales`)
//   } else {
//     console.log('La URI no tiene vocales')
//   }

//   next()
// }

// function moostrarRuta (req: Request, res: Response, next: NextFunction): void {
//   const ruta = req.url
//   ruta
//     .split('/')
//     .filter(parte => parte.trim() !== '')
//     .forEach((parte, index) => {
//       const simbolo = '>'.repeat(index + 1)
//       console.log(`${simbolo} ${parte}`)
//     })

//   next()
// }

// function metodoUsadoEspa (req: Request, res: Response, next: NextFunction): void {

// }

const PORT = Number(process.env.PORT ?? 3000)

app.get('/ping', (_, res) => {
  res.send('r')
})

async function Conectar (): Promise<void> {
  try {
    await cliente.connect()
    console.log('conectado a mongoDb')

    const database = process.env.MONGO_DB as string
    db = cliente.db(database)

    const coleccionUsuarios = process.env.MONGO_COL_USER as string
    colUsuarios = db.collection(coleccionUsuarios)

    const coleccionVacunas = process.env.MONGO_COL_VAC as string
    colVacunas = db.collection(coleccionVacunas)
    app.listen(PORT, () => {
      console.log(`servidor esuchando en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error)
  }
}

void Conectar()
