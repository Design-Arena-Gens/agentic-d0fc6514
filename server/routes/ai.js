import express from 'express'
import OpenAI from 'openai'
import ChatLog from '../models/ChatLog.js'
import Task from '../models/Task.js'
import Project from '../models/Project.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key'
})

// Chat with AI
router.post('/chat', authenticate, async (req, res) => {
  try {
    const { message } = req.body

    // Save user message
    await ChatLog.create({
      userId: req.user._id,
      role: 'user',
      content: message
    })

    // Get context: recent tasks and projects
    const tasks = await Task.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title status priority deadline')

    const projects = await Project.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name status')

    const context = `
User has ${tasks.length} tasks and ${projects.length} projects.
Recent tasks: ${tasks.map(t => `${t.title} (${t.status}, ${t.priority})`).join(', ')}
Projects: ${projects.map(p => `${p.name} (${p.status})`).join(', ')}
    `.trim()

    // Call OpenAI API (with fallback for demo)
    let aiResponse

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI assistant for TaskFlow Pro, a workflow automation app. Help users with their tasks, projects, and productivity. Context: ${context}`
          },
          { role: 'user', content: message }
        ],
        max_tokens: 500
      })

      aiResponse = completion.choices[0].message.content
    } catch (error) {
      // Fallback response if OpenAI API fails
      console.error('OpenAI API error:', error.message)
      aiResponse = `I understand you're asking about: "${message}". Based on your current workspace with ${tasks.length} tasks and ${projects.length} projects, I recommend focusing on high-priority items first. Let me know if you need help organizing your workflow!`
    }

    // Save assistant message
    await ChatLog.create({
      userId: req.user._id,
      role: 'assistant',
      content: aiResponse
    })

    res.json({ message: aiResponse })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get chat history
router.get('/chat-history', authenticate, async (req, res) => {
  try {
    const chatLogs = await ChatLog.find({ userId: req.user._id })
      .sort({ timestamp: 1 })
      .limit(100)

    res.json(chatLogs)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
