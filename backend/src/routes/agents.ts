import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { validateOrThrow, AgentConfigSchema, AgentFilterSchema } from '../utils/validation-schemas'
import { AgentManager } from '../modules/agent-manager'
import { createError, notFound } from '../middleware/error-handler'

const router = Router()
const agentManager = new AgentManager()

// List agents
router.get('/', async (req, res, next) => {
  try {
    const filters = validateOrThrow(AgentFilterSchema, req.query)
    const agents = agentManager.list(filters)
    res.json({ agents, total: agents.length })
  } catch (err) {
    next(err)
  }
})

// Get agent by ID
router.get('/:id', async (req, res, next) => {
  try {
    const agent = agentManager.get(req.params.id)
    if (!agent) return next(notFound('Agent'))
    res.json(agent)
  } catch (err) {
    next(err)
  }
})

// Register new agent
router.post('/', async (req, res, next) => {
  try {
    const config = validateOrThrow(AgentConfigSchema, req.body)
    const agent = agentManager.register({
      id: uuid(),
      ...config,
      status: 'idle',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    res.status(201).json(agent)
  } catch (err) {
    next(err)
  }
})

// Update agent
router.put('/:id', async (req, res, next) => {
  try {
    const agent = agentManager.get(req.params.id)
    if (!agent) return next(notFound('Agent'))
    
    const updates = validateOrThrow(AgentConfigSchema.partial(), req.body)
    const updated = agentManager.update(req.params.id, updates)
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

// Delete agent
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = agentManager.delete(req.params.id)
    if (!deleted) return next(notFound('Agent'))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

// Agent heartbeat
router.post('/:id/heartbeat', async (req, res, next) => {
  try {
    const agent = agentManager.get(req.params.id)
    if (!agent) return next(notFound('Agent'))
    
    agentManager.updateHeartbeat(req.params.id)
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  } catch (err) {
    next(err)
  }
})

export default router
