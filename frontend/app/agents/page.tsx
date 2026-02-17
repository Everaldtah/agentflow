'use client'

import SidebarLayout from '@/components/layout/SidebarLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useState } from 'react'

interface Agent {
  id: string
  name: string
  status: 'idle' | 'busy' | 'offline' | 'error'
  capabilities: string[]
  model?: string
}

const mockAgents: Agent[] = []

export default function AgentsPage() {
  const [agents] = useState<Agent[]>(mockAgents)
  const [showModal, setShowModal] = useState(false)

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Agents</h1>
          <Button onClick={() => setShowModal(true)}>+ Register Agent</Button>
        </div>

        {agents.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No agents registered yet</p>
              <Button onClick={() => setShowModal(true)}>Register your first agent</Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map(agent => (
              <Card key={agent.id}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{agent.name}</h3>
                    <p className="text-sm text-gray-500">{agent.model || 'Local Model'}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    agent.status === 'idle' ? 'bg-green-100 text-green-800' :
                    agent.status === 'busy' ? 'bg-blue-100 text-blue-800' :
                    agent.status === 'offline' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {agent.status}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-1">
                  {agent.capabilities.map(cap => (
                    <span key={cap} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-xs">
                      {cap}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </SidebarLayout>
  )
}
