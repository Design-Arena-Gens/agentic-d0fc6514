import express from 'express'
import Task from '../models/Task.js'
import { authenticate } from '../middleware/auth.js'
import { checkAutomations } from '../utils/automation.js'

const router = express.Router()

// Get all tasks
router.get('/', authenticate, async (req, res) => {
  try {
    const { projectId } = req.query
    const query = { userId: req.user._id }

    if (projectId) {
      query.projectId = projectId
    }

    const tasks = await Task.find(query)
      .populate('projectId', 'name')
      .sort({ createdAt: -1 })

    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create task
router.post('/', authenticate, async (req, res) => {
  try {
    const task = new Task({
      ...req.body,
      userId: req.user._id
    })

    await task.save()
    await task.populate('projectId', 'name')

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('task_created', task)

    // Check automations
    await checkAutomations('task_created', task, req.user._id, io)

    res.status(201).json(task)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update task
router.put('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    const oldStatus = task.status
    Object.assign(task, req.body)
    await task.save()
    await task.populate('projectId', 'name')

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('task_updated', task)

    // Check automations on status change
    if (oldStatus !== task.status) {
      await checkAutomations('task_status_change', task, req.user._id, io)
    }

    res.json(task)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete task
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('task_deleted', { id: task._id })

    res.json({ message: 'Task deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
