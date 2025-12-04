import { useEffect, useState } from 'react'
import axios from 'axios'
import { Plus, Trash2, Edit2, Play } from 'lucide-react'

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})

export default function Automations() {
  const [automations, setAutomations] = useState([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingAutomation, setEditingAutomation] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    trigger: {
      type: 'task_status_change',
      condition: 'completed'
    },
    action: {
      type: 'send_notification',
      params: { message: '' }
    },
    enabled: true
  })

  useEffect(() => {
    fetchAutomations()
  }, [])

  const fetchAutomations = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/automations', getAuthHeader())
      setAutomations(response.data)
    } catch (error) {
      console.error('Error fetching automations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingAutomation) {
        await axios.put(`/api/automations/${editingAutomation._id}`, formData, getAuthHeader())
      } else {
        await axios.post('/api/automations', formData, getAuthHeader())
      }
      fetchAutomations()
      setShowModal(false)
      setEditingAutomation(null)
      setFormData({
        name: '',
        trigger: { type: 'task_status_change', condition: 'completed' },
        action: { type: 'send_notification', params: { message: '' } },
        enabled: true
      })
    } catch (error) {
      console.error('Error saving automation:', error)
    }
  }

  const handleEdit = (automation) => {
    setEditingAutomation(automation)
    setFormData({
      name: automation.name,
      trigger: automation.trigger,
      action: automation.action,
      enabled: automation.enabled
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/automations/${id}`, getAuthHeader())
      fetchAutomations()
    } catch (error) {
      console.error('Error deleting automation:', error)
    }
  }

  const toggleEnabled = async (automation) => {
    try {
      await axios.put(
        `/api/automations/${automation._id}`,
        { ...automation, enabled: !automation.enabled },
        getAuthHeader()
      )
      fetchAutomations()
    } catch (error) {
      console.error('Error toggling automation:', error)
    }
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Automation Rules</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          New Automation
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : automations.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500">No automation rules yet. Create your first rule!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {automations.map(automation => (
            <div key={automation._id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <button
                    onClick={() => toggleEnabled(automation)}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      automation.enabled ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      automation.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>

                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{automation.name}</h3>
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">IF:</span> {automation.trigger.type} - {automation.trigger.condition}
                      <br />
                      <span className="font-medium">THEN:</span> {automation.action.type}
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-sm ${
                    automation.enabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {automation.enabled ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(automation)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(automation._id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {editingAutomation ? 'Edit Automation' : 'New Automation'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Automation Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input"
                  required
                />
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">IF (Trigger)</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Trigger Type</label>
                  <select
                    value={formData.trigger.type}
                    onChange={(e) => setFormData({
                      ...formData,
                      trigger: { ...formData.trigger, type: e.target.value }
                    })}
                    className="input"
                  >
                    <option value="task_status_change">Task Status Change</option>
                    <option value="task_deadline_approaching">Task Deadline Approaching</option>
                    <option value="project_created">Project Created</option>
                  </select>
                </div>

                <div className="mt-3">
                  <label className="block text-sm font-medium mb-2">Condition</label>
                  <input
                    type="text"
                    value={formData.trigger.condition}
                    onChange={(e) => setFormData({
                      ...formData,
                      trigger: { ...formData.trigger, condition: e.target.value }
                    })}
                    className="input"
                    placeholder="e.g., completed, high"
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">THEN (Action)</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Action Type</label>
                  <select
                    value={formData.action.type}
                    onChange={(e) => setFormData({
                      ...formData,
                      action: { ...formData.action, type: e.target.value }
                    })}
                    className="input"
                  >
                    <option value="send_notification">Send Notification</option>
                    <option value="create_task">Create Task</option>
                    <option value="update_status">Update Status</option>
                  </select>
                </div>

                <div className="mt-3">
                  <label className="block text-sm font-medium mb-2">Message/Parameter</label>
                  <input
                    type="text"
                    value={formData.action.params.message || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      action: {
                        ...formData.action,
                        params: { ...formData.action.params, message: e.target.value }
                      }
                    })}
                    className="input"
                    placeholder="Action parameter"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  {editingAutomation ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingAutomation(null)
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
