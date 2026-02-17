'use client'

import SidebarLayout from '@/components/layout/SidebarLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useState } from 'react'

interface Task {
  id: string
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
  priority: 'low' | 'normal' | 'high' | 'critical'
  agentId?: string
  createdAt: string
}

const mockTasks: Task[] = []

export default function TasksPage() {
  const [tasks] = useState<Task[]>(mockTasks)
  const [showModal, setShowModal] = useState(false)

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    queued: 'bg-blue-100 text-blue-800',
    running: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    failed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-600',
  }

  const priorityColors = {
    low: 'text-gray-500',
    normal: 'text-blue-600',
    high: 'text-orange-600',
    critical: 'text-red-600',
  }

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Tasks</h1>
          <Button onClick={() => setShowModal(true)}>+ Create Task</Button>
        </div>

        {tasks.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No tasks yet</p>
              <Button onClick={() => setShowModal(true)}>Create your first task</Button>
            </div>
          </Card>
        ) : (
          <Card>
            <table className="w-full">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="text-left py-3 px-4">ID</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Priority</th>
                  <th className="text-left py-3 px-4">Agent</th>
                  <th className="text-left py-3 px-4">Created</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id} className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td className="py-3 px-4 font-mono text-sm">{task.id.slice(0, 8)}...</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${statusColors[task.status]}`}>
                        {task.status}
                      </span>
                    </td>
                    <td className={`py-3 px-4 ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </td>
                    <td className="py-3 px-4 font-mono text-sm">{task.agentId?.slice(0, 8) || 'Auto'}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{task.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </SidebarLayout>
  )
}
