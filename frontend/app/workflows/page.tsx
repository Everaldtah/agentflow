'use client'

import SidebarLayout from '@/components/layout/SidebarLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useState } from 'react'

interface Workflow {
  id: string
  name: string
  description?: string
  status: 'idle' | 'running' | 'completed' | 'failed' | 'paused'
  nodeCount: number
  createdAt: string
}

const mockWorkflows: Workflow[] = []

export default function WorkflowsPage() {
  const [workflows] = useState<Workflow[]>(mockWorkflows)
  const [showBuilder, setShowBuilder] = useState(false)

  const statusColors = {
    idle: 'bg-gray-100 text-gray-800',
    running: 'bg-green-100 text-green-800',
    completed: 'bg-blue-100 text-blue-800',
    failed: 'bg-red-100 text-red-800',
    paused: 'bg-yellow-100 text-yellow-800',
  }

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Workflows</h1>
          <Button onClick={() => setShowBuilder(true)}>+ Create Workflow</Button>
        </div>

        {workflows.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No workflows defined yet</p>
              <Button onClick={() => setShowBuilder(true)}>Build your first workflow</Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map(workflow => (
              <Card key={workflow.id}>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{workflow.name}</h3>
                  <span className={`px-2 py-1 rounded text-xs ${statusColors[workflow.status]}`}>
                    {workflow.status}
                  </span>
                </div>
                {workflow.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{workflow.description}</p>
                )}
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>{workflow.nodeCount} nodes</span>
                  <span>{workflow.createdAt}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" size="sm">Edit</Button>
                  <Button size="sm">Run</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </SidebarLayout>
  )
}
