'use client'

import SidebarLayout from '@/components/layout/SidebarLayout'
import Card from '@/components/ui/Card'

export default function LogsPage() {
  return (
    <SidebarLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Logs & Monitoring</h1>
        
        <Card title="Real-time Logs">
          <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-green-400 h-96 overflow-y-auto">
            <p className="text-gray-500">[System] Waiting for events...</p>
            <p className="text-gray-500">[System] AgentFlow v1.0.0 initialized</p>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Recent Events">
            <p className="text-gray-500 dark:text-gray-400">No recent events</p>
          </Card>
          <Card title="Performance Metrics">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU Usage</span>
                  <span>--</span>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded">
                  <div className="h-2 bg-blue-500 rounded" style={{ width: '0%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memory</span>
                  <span>--</span>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded">
                  <div className="h-2 bg-green-500 rounded" style={{ width: '0%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Queue Size</span>
                  <span>0</span>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded">
                  <div className="h-2 bg-purple-500 rounded" style={{ width: '0%' }}></div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  )
}
