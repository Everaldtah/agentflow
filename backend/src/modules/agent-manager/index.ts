import { Agent, AgentStatus, AgentConfig } from '../types'
import { createLogger } from '../utils/logger'

const log = createLogger('agent-manager')

export class AgentManager {
  private agents: Map<string, Agent> = new Map()
  private heartbeats: Map<string, Date> = new Map()

  register(agent: Agent): Agent {
    log.info({ agentId: agent.id, name: agent.name }, 'Registering agent')
    this.agents.set(agent.id, agent)
    this.heartbeats.set(agent.id, new Date())
    return agent
  }

  get(id: string): Agent | undefined {
    return this.agents.get(id)
  }

  list(filters?: { page?: number; limit?: number; status?: AgentStatus; capability?: string }): Agent[] {
    let agents = Array.from(this.agents.values())
    
    if (filters?.status) {
      agents = agents.filter(a => a.status === filters.status)
    }
    
    if (filters?.capability) {
      agents = agents.filter(a => a.capabilities.includes(filters.capability!))
    }
    
    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const offset = (page - 1) * limit
    
    return agents.slice(offset, offset + limit)
  }

  update(id: string, updates: Partial<AgentConfig>): Agent | undefined {
    const agent = this.agents.get(id)
    if (!agent) return undefined
    
    const updated = {
      ...agent,
      ...updates,
      updatedAt: new Date(),
    }
    this.agents.set(id, updated)
    log.info({ agentId: id }, 'Agent updated')
    return updated
  }

  delete(id: string): boolean {
    const deleted = this.agents.delete(id)
    this.heartbeats.delete(id)
    if (deleted) {
      log.info({ agentId: id }, 'Agent deleted')
    }
    return deleted
  }

  updateHeartbeat(id: string): void {
    this.heartbeats.set(id, new Date())
    const agent = this.agents.get(id)
    if (agent && agent.status !== 'busy') {
      agent.status = 'idle'
    }
  }

  setStatus(id: string, status: AgentStatus): void {
    const agent = this.agents.get(id)
    if (agent) {
      agent.status = status
      agent.updatedAt = new Date()
    }
  }

  findAvailableAgent(capabilities: string[]): Agent | undefined {
    for (const agent of this.agents.values()) {
      if (agent.status === 'idle') {
        const hasAllCapabilities = capabilities.every(cap => 
          agent.capabilities.includes(cap)
        )
        if (hasAllCapabilities || capabilities.length === 0) {
          return agent
        }
      }
    }
    return undefined
  }

  getAgentLoad(id: string): number {
    // Return current load (0-1) based on concurrency
    const agent = this.agents.get(id)
    if (!agent) return 0
    // Simplified: return 0 if idle, 0.5 if busy
    return agent.status === 'busy' ? 0.5 : 0
  }
}
