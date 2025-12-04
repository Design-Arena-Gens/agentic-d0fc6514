import express from 'express'
import Automation from '../models/Automation.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Get all automations
router.get('/', authenticate, async (req, res) => {
  try {
    const automations = await Automation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })

    res.json(automations)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create automation
router.post('/', authenticate, async (req, res) => {
  try {
    const automation = new Automation({
      ...req.body,
      userId: req.user._id
    })

    await automation.save()
    res.status(201).json(automation)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update automation
router.put('/:id', authenticate, async (req, res) => {
  try {
    const automation = await Automation.findOne({ _id: req.params.id, userId: req.user._id })

    if (!automation) {
      return res.status(404).json({ message: 'Automation not found' })
    }

    Object.assign(automation, req.body)
    await automation.save()

    res.json(automation)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete automation
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const automation = await Automation.findOneAndDelete({ _id: req.params.id, userId: req.user._id })

    if (!automation) {
      return res.status(404).json({ message: 'Automation not found' })
    }

    res.json({ message: 'Automation deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
