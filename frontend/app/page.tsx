import SidebarLayout from '@/components/layout/SidebarLayout'

export default function Home() {
  return (
    <SidebarLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Welcome to AgentFlow</h1>
        <p className="text-gray-600 dark:text-gray-400">
          An agentic orchestration platform for smaller AI models.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Active Agents</h3>
            <p className="text-3xl font-bold text-blue-600">0</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Running Tasks</h3>
            <p className="text-3xl font-bold text-green-600">0</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Workflows</h3>
            <p className="text-3xl font-bold text-purple-600">0</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Completed Today</h3>
            <p className="text-3xl font-bold text-gray-600">0</p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <a href="/agents" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Register Agent
            </a>
            <a href="/tasks" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
              Create Task
            </a>
            <a href="/workflows" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
              Build Workflow
            </a>
          </div>
        </div>
      </div>
    </SidebarLayout>
  )
}
