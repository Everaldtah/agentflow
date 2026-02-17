import type {
  Agent,
  Task,
  Workflow,
  LogEntry,
  SystemHealth,
  DashboardStats,
  ApiResponse,
  PaginatedResponse,
  TaskFilters,
  AgentFilters,
} from '@/types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.message || data.error || 'Request failed',
        }
      }

      return {
        success: true,
        data,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      }
    }
  }

  // Dashboard
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return this.request<DashboardStats>('/dashboard/stats')
  }

  async getSystemHealth(): Promise<ApiResponse<SystemHealth>> {
    return this.request<SystemHealth>('/system/health')
  }

  // Agents
  async getAgents(filters?: AgentFilters): Promise<ApiResponse<PaginatedResponse<Agent>>> {
    const params = new URLSearchParams()
    if (filters?.status?.length) params.set('status', filters.status.join(','))
    if (filters?.type?.length) params.set('type', filters.type.join(','))
    if (filters?.search) params.set('search', filters.search)
    
    const query = params.toString() ? `?${params.toString()}` : ''
    return this.request<PaginatedResponse<Agent>>(`/agents${query}`)
  }

  async getAgent(id: string): Promise<ApiResponse<Agent>> {
    return this.request<Agent>(`/agents/${id}`)
  }

  async createAgent(data: Partial<Agent>): Promise<ApiResponse<Agent>> {
    return this.request<Agent>('/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateAgent(id: string, data: Partial<Agent>): Promise<ApiResponse<Agent>> {
    return this.request<Agent>(`/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteAgent(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/agents/${id}`, {
      method: 'DELETE',
    })
  }

  // Tasks
  async getTasks(filters?: TaskFilters): Promise<ApiResponse<PaginatedResponse<Task>>> {
    const params = new URLSearchParams()
    if (filters?.status?.length) params.set('status', filters.status.join(','))
    if (filters?.priority?.length) params.set('priority', filters.priority.join(','))
    if (filters?.agentId) params.set('agentId', filters.agentId)
    if (filters?.workflowId) params.set('workflowId', filters.workflowId)
    if (filters?.search) params.set('search', filters.search)
    if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom)
    if (filters?.dateTo) params.set('dateTo', filters.dateTo)
    
    const query = params.toString() ? `?${params.toString()}` : ''
    return this.request<PaginatedResponse<Task>>(`/tasks${query}`)
  }

  async getTask(id: string): Promise<ApiResponse<Task>> {
    return this.request<Task>(`/tasks/${id}`)
  }

  async createTask(data: Partial<Task>): Promise<ApiResponse<Task>> {
    return this.request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateTask(id: string, data: Partial<Task>): Promise<ApiResponse<Task>> {
    return this.request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async cancelTask(id: string): Promise<ApiResponse<Task>> {
    return this.request<Task>(`/tasks/${id}/cancel`, {
      method: 'POST',
    })
  }

  async retryTask(id: string): Promise<ApiResponse<Task>> {
    return this.request<Task>(`/tasks/${id}/retry`, {
      method: 'POST',
    })
  }

  // Workflows
  async getWorkflows(): Promise<ApiResponse<Workflow[]>> {
    return this.request<Workflow[]>('/workflows')
  }

  async getWorkflow(id: string): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>(`/workflows/${id}`)
  }

  async createWorkflow(data: Partial<Workflow>): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>('/workflows', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateWorkflow(id: string, data: Partial<Workflow>): Promise<ApiResponse<Workflow>> {
    return this.request<Workflow>(`/workflows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteWorkflow(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/workflows/${id}`, {
      method: 'DELETE',
    })
  }

  async executeWorkflow(id: string, input?: Record<string, unknown>): Promise<ApiResponse<Task>> {
    return this.request<Task>(`/workflows/${id}/execute`, {
      method: 'POST',
      body: JSON.stringify({ input }),
    })
  }

  // Logs
  async getLogs(params?: {
    agentId?: string
    taskId?: string
    workflowId?: string
    level?: string
    limit?: number
    offset?: number
  }): Promise<ApiResponse<PaginatedResponse<LogEntry>>> {
    const searchParams = new URLSearchParams()
    if (params?.agentId) searchParams.set('agentId', params.agentId)
    if (params?.taskId) searchParams.set('taskId', params.taskId)
    if (params?.workflowId) searchParams.set('workflowId', params.workflowId)
    if (params?.level) searchParams.set('level', params.level)
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.offset) searchParams.set('offset', String(params.offset))
    
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return this.request<PaginatedResponse<LogEntry>>(`/logs${query}`)
  }

  // WebSocket for real-time logs
  createLogStream(onMessage: (log: LogEntry) => void): WebSocket | null {
    const wsUrl = this.baseUrl.replace('http', 'ws') + '/logs/stream'
    try {
      const ws = new WebSocket(wsUrl)
      ws.onmessage = (event) => {
        const log = JSON.parse(event.data) as LogEntry
        onMessage(log)
      }
      return ws
    } catch {
      console.error('Failed to create WebSocket connection')
      return null
    }
  }
}

export const api = new ApiClient(API_BASE)
export { ApiClient }
