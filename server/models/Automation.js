import mongoose from 'mongoose'

const automationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  trigger: {
    type: {
      type: String,
      required: true
    },
    condition: {
      type: String,
      required: true
    }
  },
  action: {
    type: {
      type: String,
      required: true
    },
    params: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  enabled: {
    type: Boolean,
    default: true
  },
  lastRun: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model('Automation', automationSchema)
