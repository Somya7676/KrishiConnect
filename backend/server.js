import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'



const currentFile = fileURLToPath(import.meta.url)
const currentDirectory = path.dirname(currentFile)

const app = express()
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.FRONTEND_URL
].filter(Boolean)

console.log('Allowed CORS origins:', allowedOrigins)

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}))
app.use(express.json())

// Serve uploaded product images
app.use(
  '/uploads',
  express.static(path.join(currentDirectory, 'uploads'))
)

app.use('/api/auth', authRoutes)
// Product routes
app.use('/api/products', productRoutes)

app.get('/', (_req, res) => {
  res.json({ success: true, message: 'KrishiConnect API is running.' })
})

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected'
  })
})

const PORT = process.env.PORT || 5000

async function startServer() {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI)
      console.log('Connected database:', mongoose.connection.name)
      console.log('MongoDB connected successfully')
    } else {
      console.log('MONGODB_URI not set yet; running without database for initial setup')
    }

    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`))
  } catch (error) {
    console.error('Unable to start server:', error.message)
    process.exit(1)
  }
}

startServer()
