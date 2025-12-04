import Automation from '../models/Automation.js'

export async function checkAutomations(eventType, data, userId, io) {
  try {
    const automations = await Automation.find({
      userId,
      enabled: true,
      'trigger.type': eventType
    })

    for (const automation of automations) {
      // Check if condition matches
      let shouldTrigger = false

      switch (eventType) {
        case 'task_status_change':
          shouldTrigger = data.status === automation.trigger.condition
          break
        case 'task_created':
          shouldTrigger = true
          break
        case 'project_created':
          shouldTrigger = true
          break
        default:
          break
      }

      if (shouldTrigger) {
        await executeAutomation(automation, data, io, userId)
        automation.lastRun = new Date()
        await automation.save()
      }
    }
  } catch (error) {
    console.error('Error checking automations:', error)
  }
}

async function executeAutomation(automation, data, io, userId) {
  try {
    switch (automation.action.type) {
      case 'send_notification':
        io.to(userId.toString()).emit('notification', {
          message: automation.action.params.message || `Automation "${automation.name}" triggered`,
          type: 'info',
          timestamp: new Date()
        })
        break

      case 'create_task':
        // Could create a new task here
        io.to(userId.toString()).emit('notification', {
          message: `Task created by automation: ${automation.name}`,
          type: 'success',
          timestamp: new Date()
        })
        break

      case 'update_status':
        io.to(userId.toString()).emit('notification', {
          message: `Status updated by automation: ${automation.name}`,
          type: 'info',
          timestamp: new Date()
        })
        break

      default:
        console.log('Unknown automation action:', automation.action.type)
    }
  } catch (error) {
    console.error('Error executing automation:', error)
  }
}
