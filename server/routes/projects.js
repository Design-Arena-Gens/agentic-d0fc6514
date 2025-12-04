import express from 'express'
import Project from '../models/Project.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Get all projects
router.get('/', authenticate, async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user._id })
      .sort({ createdAt: -1 })

    res.json(projects)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create project
router.post('/', authenticate, async (req, res) => {
  try {
    const project = new Project({
      ...req.body,
      userId: req.user._id
    })

    await project.save()

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('project_created', project)

    res.status(201).json(project)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update project
router.put('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user._id })

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    Object.assign(project, req.body)
    await project.save()

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('project_updated', project)

    res.json(project)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete project
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id })

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    // Emit real-time update
    const io = req.app.get('io')
    io.to(req.user._id.toString()).emit('project_deleted', { id: project._id })

    res.json({ message: 'Project deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
