import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import phoneticsRouter from './routes/phonetics.js'

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/phonetics', phoneticsRouter)

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
