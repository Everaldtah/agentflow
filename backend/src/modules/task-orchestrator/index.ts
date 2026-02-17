import { Task, TaskStatus, TaskPriority, TaskInput } from '../types'
import { createLogger } from '../utils/logger'
import { AgentManager } from '../agent-manager'

const log = createLogger('task-orchestrator')

interface TaskQueueItem {
  task: Task
  priority: TaskPriority
}

const priorityOrder: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1,
}

export class TaskOrchestrator {
  private tasks: Map<string, Task> = new Map()
  private taskLogs: Map<string, Array<{ level: string; message: string; timestamp: Date }>> = new Map()
  private queue: TaskQueueItem[] = []
  private agentManager: AgentManager

  constructor(agentManager?: AgentManager) {
    this.agentManager = agentManager || new AgentManager()
  }

  create(task: Task): Task {
    log.info({ taskId: task.id }, 'Creating task')
    this.tasks.set(task.id, task)
    this.taskLogs.set(task.id, [])
    this.log(task.id, 'info', 'Task created')
    
    // Add to queue
    this.queue.push({ task, priority: task.priority })
    this.sortQueue()
    
    // Try to process queue
    this.processQueue()
    
    return task
  }

  get(id: string): Task | undefined {
    return this.tasks.get(id)
  }

  list(filters?: { page?: number; limit?: number; status?: TaskStatus; priority?: TaskPriority; agentId?: string }): Task[] {
    let tasks = Array.from(this.tasks.values())
    
    if (filters?.status) {
      tasks = tasks.filter(t => t.status === filters.status)
    }
    if (filters?.priority) {
      tasks = tasks.filter(t => t.priority === filters.priority)
    }
    if (filters?.agentId) {
      tasks = tasks.filter(t => t.agentId === filters.agentId)
    }
    
    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const offset = (page - 1) * limit
    
    return tasks.slice(offset, offset + limit)
  }

  update(id: string, updates: Partial<Task>): Task | undefined {
    const task = this.tasks.get(id)
    if (!task) return undefined
    
    const updated = { ...task, ...updates }
    this.tasks.set(id, updated)
    log.info({ taskId: id, status: updated.status }, 'Task updated')
    return updated
  }

  cancel(id: string): void {
    const task = this.tasks.get(id)
    if (task && (task.status === 'pending' || task.status === 'queued')) {
      task.status = 'cancelled'
      this.queue = this.queue.filter(item => item.task.id !== id)
      this.log(id, 'info', 'Task cancelled')
    }
  }

  getLogs(id: string): Array<{ level: string; message: string; timestamp: Date }> {
    return this.taskLogs.get(id) || []
  }

  private log(taskId: string, level: string, message: string): void {
    const logs = this.taskLogs.get(taskId) || []
    logs.push({ level, message, timestamp: new Date() })
    this.taskLogs.set(taskId, logs)
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
  }

  private processQueue(): void {
    while (this.queue.length > 0) {
      const item = this.queue[0]
      const task = item.task
      
      // Find available agent
      const requiredCapabilities = task.requiresCapabilities || []
      const agent = this.agentManager.findAvailableAgent(requiredCapabilities)
      
      if (agent) {
        this.queue.shift()
        this.assignTask(task, agent.id)
      } else {
        // No agent available, task stays in queue
        task.status = 'queued'
        this.log(task.id, 'info', 'No available agent, task queued')
        break
      }
    }
  }

  private assignTask(task: Task, agentId: string): void {
    task.agentId = agentId
    task.status = 'running'
    task.startedAt = new Date()
    
    this.agentManager.setStatus(agentId, 'busy')
    this.log(task.id, 'info', `Task assigned to agent ${agentId}`)
    
    // Simulate task completion (in real implementation, this would call the agent)
    this.simulateTaskExecution(task)
  }

  private simulateTaskExecution(task: Task): void {
    setTimeout(() => {
      task.status = 'completed'
      task.completedAt = new Date()
      task.output = { result: 'Task completed successfully' }
      
      if (task.agentId) {
        this.agentManager.setStatus(task.agentId, 'idle')
      }
      
      this.log(task.id, 'info', 'Task completed')
      this.processQueue()
    }, 1000)
  }
}
