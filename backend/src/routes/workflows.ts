import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { validateOrThrow, WorkflowDefinitionSchema, PaginationSchema } from '../utils/validation-schemas'
import { WorkflowEngine } from '../modules/workflow-engine'
import { notFound } from '../middleware/error-handler'

const router = Router()
const workflowEngine = new WorkflowEngine()

// List workflows
router.get('/', async (req, res, next) => {
  try {
    const filters = validateOrThrow(PaginationSchema, req.query)
    const workflows = workflowEngine.list(filters)
    res.json({ workflows, total: workflows.length })
  } catch (err) {
    next(err)
  }
})

// Get workflow by ID
router.get('/:id', async (req, res, next) => {
  try {
    const workflow = workflowEngine.get(req.params.id)
    if (!workflow) return next(notFound('Workflow'))
    res.json(workflow)
  } catch (err) {
    next(err)
  }
})

// Create workflow
router.post('/', async (req, res, next) => {
  try {
    const definition = validateOrThrow(WorkflowDefinitionSchema, req.body)
    const workflow = workflowEngine.create({
      id: uuid(),
      ...definition,
      status: 'idle',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    res.status(201).json(workflow)
  } catch (err) {
    next(err)
  }
})

// Update workflow
router.put('/:id', async (req, res, next) => {
  try {
    const workflow = workflowEngine.get(req.params.id)
    if (!workflow) return next(notFound('Workflow'))
    
    const updates = validateOrThrow(WorkflowDefinitionSchema.partial(), req.body)
    const updated = workflowEngine.update(req.params.id, updates)
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

// Delete workflow
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = workflowEngine.delete(req.params.id)
    if (!deleted) return next(notFound('Workflow'))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

// Execute workflow
router.post('/:id/execute', async (req, res, next) => {
  try {
    const workflow = workflowEngine.get(req.params.id)
    if (!workflow) return next(notFound('Workflow'))
    
    const execution = await workflowEngine.execute(req.params.id, req.body.context)
    res.status(202).json(execution)
  } catch (err) {
    next(err)
  }
})

// List workflow executions
router.get('/:id/executions', async (req, res, next) => {
  try {
    const workflow = workflowEngine.get(req.params.id)
    if (!workflow) return next(notFound('Workflow'))
    
    const executions = workflowEngine.getExecutions(req.params.id)
    res.json({ executions })
  } catch (err) {
    next(err)
  }
})

export default router
