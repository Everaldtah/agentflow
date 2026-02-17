// Core types for AgentFlow

export interface Agent {
  id: string
  name: string
  description: string
  status: AgentStatus
  type: AgentType
  capabilities: string[]
  config: Record<string, unknown>
  createdAt: string
  updatedAt: string
  lastActiveAt?: string
  metrics: AgentMetrics
}

export type AgentStatus = 'idle' | 'active' | 'busy' | 'error' | 'offline'
export type AgentType = 'worker' | 'coordinator' | 'specialist' | 'hybrid'

export interface AgentMetrics {
  tasksCompleted: number
  tasksFailed: number
  avgExecutionTime: number
  successRate: number
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignedAgentId?: string
  workflowId?: string
  input: Record<string, unknown>
  output?: Record<string, unknown>
  error?: string
  createdAt: string
  updatedAt: string
  startedAt?: string
  completedAt?: string
  dependencies: string[]
  metadata: TaskMetadata
}

export type TaskStatus = 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

export interface TaskMetadata {
  estimatedDuration?: number
  actualDuration?: number
  retryCount: number
  maxRetries: number
  tags: string[]
}

export interface Workflow {
  id: string
  name: string
  description: string
  status: WorkflowStatus
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  variables: Record<string, unknown>
  triggers: WorkflowTrigger[]
  createdAt: string
  updatedAt: string
  lastRunAt?: string
  executionCount: number
}

export type WorkflowStatus = 'draft' | 'active' | 'paused' | 'archived'

export interface WorkflowNode {
  id: string
  type: WorkflowNodeType
  position: { x: number; y: number }
  data: {
    label: string
    agentId?: string
    taskTemplate?: Partial<Task>
    config?: Record<string, unknown>
  }
}

export type WorkflowNodeType = 'start' | 'end' | 'agent' | 'task' | 'condition' | 'parallel' | 'delay'

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  label?: string
  condition?: string
}

export interface WorkflowTrigger {
  type: 'manual' | 'schedule' | 'webhook' | 'event'
  config: Record<string, unknown>
}

export interface LogEntry {
  id: string
  timestamp: string
  level: LogLevel
  source: string
  message: string
  metadata?: Record<string, unknown>
  taskId?: string
  agentId?: string
  workflowId?: string
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical'

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy'
  uptime: number
  version: string
  components: ComponentHealth[]
  metrics: SystemMetrics
}

export interface ComponentHealth {
  name: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  message?: string
  lastCheck: string
}

export interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  activeConnections: number
  queueSize: number
  throughput: number
}

export interface DashboardStats {
  totalAgents: number
  activeAgents: number
  totalTasks: number
  runningTasks: number
  completedTasks24h: number
  failedTasks24h: number
  avgTaskDuration: number
  systemHealth: SystemHealth
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Filter and sort types
export interface TaskFilters {
  status?: TaskStatus[]
  priority?: TaskPriority[]
  agentId?: string
  workflowId?: string
  search?: string
  dateFrom?: string
  dateTo?: string
}

export interface AgentFilters {
  status?: AgentStatus[]
  type?: AgentType[]
  search?: string
}

export type SortDirection = 'asc' | 'desc'

export interface SortConfig {
  field: string
  direction: SortDirection
}
