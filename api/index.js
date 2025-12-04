// Vercel serverless function wrapper for Express API
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from '../server/routes/auth.js'
import taskRoutes from '../server/routes/tasks.js'
import projectRoutes from '../server/routes/projects.js'
import automationRoutes from '../server/routes/automations.js'
import aiRoutes from '../server/routes/ai.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Connect to MongoDB (with connection caching for serverless)
let cachedDb = null

async function connectToDatabase() {
  if (cachedDb) {
    return cachedDb
  }

  const connection = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow')
  cachedDb = connection
  return cachedDb
}

// Connect before handling requests
app.use(async (req, res, next) => {
  try {
    await connectToDatabase()
    next()
  } catch (error) {
    res.status(500).json({ error: 'Database connection failed' })
  }
})

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/automations', automationRoutes)
app.use('/api/ai', aiRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TaskFlow API is running' })
})

// Export for Vercel
export default app
