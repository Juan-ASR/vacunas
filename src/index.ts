import cors from 'cors'
import dotenv from 'dotenv'
import express, { json } from 'express'

dotenv.config()

const app = express()
app.use(cors())
app.use(json())

const PORT = Number(process.env.PORT ?? 3000)

app.get('/ping', (_, res) => {
  res.send('r')
})

app.listen(PORT, () => {
  console.log(`servidor esuchando en http://localhost:${PORT}`)
})
