import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { validateOrThrow, TaskDefinitionSchema, TaskFilterSchema } from '../utils/validation-schemas'
import { TaskOrchestrator } from '../modules/task-orchestrator'
import { notFound } from '../middleware/error-handler'

const router = Router()
const orchestrator = new TaskOrchestrator()

// List tasks
router.get('/', async (req, res, next) => {
  try {
    const filters = validateOrThrow(TaskFilterSchema, req.query)
    const tasks = orchestrator.list(filters)
    res.json({ tasks, total: tasks.length })
  } catch (err) {
    next(err)
  }
})

// Get task by ID
router.get('/:id', async (req, res, next) => {
  try {
    const task = orchestrator.get(req.params.id)
    if (!task) return next(notFound('Task'))
    res.json(task)
  } catch (err) {
    next(err)
  }
})

// Create new task
router.post('/', async (req, res, next) => {
  try {
    const definition = validateOrThrow(TaskDefinitionSchema, req.body)
    const task = orchestrator.create({
      id: uuid(),
      ...definition,
      status: 'pending',
      createdAt: new Date(),
    })
    res.status(201).json(task)
  } catch (err) {
    next(err)
  }
})

// Update task
router.put('/:id', async (req, res, next) => {
  try {
    const task = orchestrator.get(req.params.id)
    if (!task) return next(notFound('Task'))
    
    const updated = orchestrator.update(req.params.id, req.body)
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

// Cancel task
router.delete('/:id', async (req, res, next) => {
  try {
    const task = orchestrator.get(req.params.id)
    if (!task) return next(notFound('Task'))
    
    orchestrator.cancel(req.params.id)
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

// Get task logs
router.get('/:id/logs', async (req, res, next) => {
  try {
    const task = orchestrator.get(req.params.id)
    if (!task) return next(notFound('Task'))
    
    const logs = orchestrator.getLogs(req.params.id)
    res.json({ logs })
  } catch (err) {
    next(err)
  }
})

export default router
