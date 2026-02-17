import { Workflow, WorkflowNode, WorkflowExecution } from '../types'
import { createLogger } from '../utils/logger'
import { TaskOrchestrator } from '../task-orchestrator'
import { AgentManager } from '../agent-manager'

const log = createLogger('workflow-engine')

export class WorkflowEngine {
  private workflows: Map<string, Workflow> = new Map()
  private executions: Map<string, WorkflowExecution> = new Map()
  private taskOrchestrator: TaskOrchestrator
  private agentManager: AgentManager

  constructor(taskOrchestrator?: TaskOrchestrator, agentManager?: AgentManager) {
    this.agentManager = agentManager || new AgentManager()
    this.taskOrchestrator = taskOrchestrator || new TaskOrchestrator(this.agentManager)
  }

  create(workflow: Workflow): Workflow {
    log.info({ workflowId: workflow.id, name: workflow.name }, 'Creating workflow')
    this.workflows.set(workflow.id, workflow)
    return workflow
  }

  get(id: string): Workflow | undefined {
    return this.workflows.get(id)
  }

  list(filters?: { page?: number; limit?: number }): Workflow[] {
    let workflows = Array.from(this.workflows.values())
    
    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const offset = (page - 1) * limit
    
    return workflows.slice(offset, offset + limit)
  }

  update(id: string, updates: Partial<Workflow>): Workflow | undefined {
    const workflow = this.workflows.get(id)
    if (!workflow) return undefined
    
    const updated = { ...workflow, ...updates, updatedAt: new Date() }
    this.workflows.set(id, updated)
    log.info({ workflowId: id }, 'Workflow updated')
    return updated
  }

  delete(id: string): boolean {
    const deleted = this.workflows.delete(id)
    if (deleted) {
      log.info({ workflowId: id }, 'Workflow deleted')
    }
    return deleted
  }

  async execute(workflowId: string, context: Record<string, any> = {}): Promise<WorkflowExecution> {
    const workflow = this.workflows.get(workflowId)
    if (!workflow) {
      throw new Error('Workflow not found')
    }

    const executionId = crypto.randomUUID()
    const execution: WorkflowExecution = {
      id: executionId,
      workflowId,
      status: 'running',
      context: { ...context },
      nodeResults: {},
      startedAt: new Date(),
    }

    this.executions.set(executionId, execution)
    workflow.status = 'running'

    log.info({ executionId, workflowId }, 'Starting workflow execution')

    // Execute nodes in topological order
    try {
      await this.executeNodes(workflow, execution)
      execution.status = 'completed'
      execution.completedAt = new Date()
      workflow.status = 'completed'
      log.info({ executionId }, 'Workflow completed successfully')
    } catch (error) {
      execution.status = 'failed'
      execution.completedAt = new Date()
      execution.error = error instanceof Error ? error.message : 'Unknown error'
      workflow.status = 'failed'
      log.error({ executionId, error: execution.error }, 'Workflow failed')
    }

    return execution
  }

  private async executeNodes(workflow: Workflow, execution: WorkflowExecution): Promise<void> {
    const nodes = workflow.definition.nodes
    const executed = new Set<string>()
    const nodeResults = execution.nodeResults || {}

    // Build dependency graph
    const dependencies = new Map<string, string[]>()
    for (const node of nodes) {
      dependencies.set(node.id, node.dependencies || [])
    }

    // Execute nodes in order
    while (executed.size < nodes.length) {
      // Find nodes that can be executed (all dependencies met)
      const readyNodes = nodes.filter(node => {
        if (executed.has(node.id)) return false
        const deps = dependencies.get(node.id) || []
        return deps.every(dep => executed.has(dep))
      })

      if (readyNodes.length === 0 && executed.size < nodes.length) {
        throw new Error('Circular dependency or missing node in workflow')
      }

      // Execute ready nodes in parallel
      await Promise.all(readyNodes.map(node => this.executeNode(node, execution, nodeResults)))
      
      for (const node of readyNodes) {
        executed.add(node.id)
      }
    }
  }

  private async executeNode(
    node: WorkflowNode,
    execution: WorkflowExecution,
    nodeResults: Record<string, any>
  ): Promise<void> {
    log.info({ nodeId: node.id, executionId: execution.id }, 'Executing node')

    // Find agent for this node
    let agentId = node.agentId
    if (!agentId && node.requiresCapabilities) {
      const agent = this.agentManager.findAvailableAgent(node.requiresCapabilities)
      agentId = agent?.id
    }

    if (!agentId) {
      throw new Error(`No agent available for node ${node.id}`)
    }

    // Create task for this node
    const task = await this.taskOrchestrator.create({
      id: crypto.randomUUID(),
      agentId,
      input: node.taskInput,
      priority: 'normal',
      status: 'pending',
      createdAt: new Date(),
    })

    // Wait for task completion (simplified - in real implementation, use proper async handling)
    await new Promise(resolve => setTimeout(resolve, 500))

    nodeResults[node.id] = {
      taskId: task.id,
      status: 'completed',
      output: { result: `Node ${node.name} completed` },
    }
  }

  getExecutions(workflowId: string): WorkflowExecution[] {
    return Array.from(this.executions.values())
      .filter(e => e.workflowId === workflowId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
  }
}
