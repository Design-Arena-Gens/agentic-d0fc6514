import { useEffect, useState } from 'react'
import { useTaskStore } from '../store/taskStore'
import { useProjectStore } from '../store/projectStore'
import { CheckSquare, FolderKanban, Clock, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'

export default function Dashboard() {
  const { tasks, fetchTasks } = useTaskStore()
  const { projects, fetchProjects } = useProjectStore()
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalProjects: 0
  })

  useEffect(() => {
    fetchTasks()
    fetchProjects()
  }, [fetchTasks, fetchProjects])

  useEffect(() => {
    setStats({
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      pendingTasks: tasks.filter(t => t.status === 'pending').length,
      totalProjects: projects.length
    })
  }, [tasks, projects])

  const upcomingTasks = tasks
    .filter(t => t.deadline && new Date(t.deadline) > new Date() && t.status !== 'completed')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5)

  const statCards = [
    { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: 'primary' },
    { label: 'Completed', value: stats.completedTasks, icon: TrendingUp, color: 'green' },
    { label: 'Pending', value: stats.pendingTasks, icon: Clock, color: 'orange' },
    { label: 'Projects', value: stats.totalProjects, icon: FolderKanban, color: 'purple' }
  ]

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.label}</p>
                  <p className="text-3xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 bg-${stat.color}-100 rounded-lg`}>
                  <Icon className={`text-${stat.color}-600`} size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Upcoming Tasks */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Upcoming Deadlines</h2>
        {upcomingTasks.length === 0 ? (
          <p className="text-gray-500">No upcoming tasks with deadlines</p>
        ) : (
          <div className="space-y-3">
            {upcomingTasks.map(task => (
              <div key={task._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-gray-500">{task.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-orange-600">
                    {format(new Date(task.deadline), 'MMM dd, yyyy')}
                  </p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    task.priority === 'high' ? 'bg-red-100 text-red-600' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
