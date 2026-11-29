
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'

dotenv.config()

const app = express()

app.use(helmet())

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
}))

app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Coy Discover API is running!',
    timestamp: new Date().toISOString(),
  })
})

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Coy Discover API',
  })
})

const PORT = process.env.PORT || 8000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
