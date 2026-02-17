import SidebarLayout from '@/components/layout/SidebarLayout'
import Card from '@/components/ui/Card'

export default function DashboardPage() {
  return (
    <SidebarLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Agents</h3>
            <p className="text-2xl font-bold mt-1">0</p>
            <p className="text-xs text-green-600 mt-2">All systems operational</p>
          </Card>
          <Card>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Tasks</h3>
            <p className="text-2xl font-bold mt-1">0</p>
            <p className="text-xs text-blue-600 mt-2">0 queued</p>
          </Card>
          <Card>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Workflows</h3>
            <p className="text-2xl font-bold mt-1">0</p>
            <p className="text-xs text-purple-600 mt-2">0 running</p>
          </Card>
          <Card>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Success Rate</h3>
            <p className="text-2xl font-bold mt-1">--</p>
            <p className="text-xs text-gray-500 mt-2">No data yet</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Recent Tasks">
            <p className="text-gray-500 dark:text-gray-400">No recent tasks</p>
          </Card>
          <Card title="System Health">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>API Server</span>
                <span className="text-green-600">● Online</span>
              </div>
              <div className="flex justify-between">
                <span>Database</span>
                <span className="text-yellow-600">● Checking...</span>
              </div>
              <div className="flex justify-between">
                <span>Redis Queue</span>
                <span className="text-yellow-600">● Checking...</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  )
}
