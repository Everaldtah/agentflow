import { z } from 'zod';

// ============================================================================
// Agent Schemas
// ============================================================================

export const AgentCapabilitySchema = z.string().min(1);

export const AgentConfigSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  capabilities: z.array(AgentCapabilitySchema).min(1),
  endpoint: z.string().url().optional(),
  model: z.string().max(255).optional(),
  maxConcurrency: z.number().int().positive().max(100).optional().default(1),
  timeout: z.number().int().positive().max(3600000).optional().default(30000),
  metadata: z.record(z.unknown()).optional(),
});

export const AgentIdSchema = z.string().uuid();

// ============================================================================
// Task Schemas
// ============================================================================

export const TaskPrioritySchema = z.enum(['low', 'normal', 'high', 'critical']);

export const TaskFileSchema = z.object({
  name: z.string().min(1),
  content: z.string(),
  mimeType: z.string(),
});

export const TaskInputSchema = z.object({
  query: z.string().min(1).max(100000),
  context: z.record(z.unknown()).optional(),
  files: z.array(TaskFileSchema).max(10).optional(),
});

export const TaskDefinitionSchema = z.object({
  agentId: z.string().uuid().optional(),
  input: TaskInputSchema,
  priority: TaskPrioritySchema.optional().default('normal'),
  timeout: z.number().int().positive().max(3600000).optional(),
  metadata: z.record(z.unknown()).optional(),
  requiresCapabilities: z.array(z.string()).optional(),
});

export const TaskIdSchema = z.string().uuid();

// ============================================================================
// Workflow Schemas
// ============================================================================

export const WorkflowNodeConditionSchema = z.object({
  type: z.enum(['always', 'on_success', 'on_failure', 'expression']),
  expression: z.string().max(1000).optional(),
});

export const WorkflowNodeSchema = z.object({
  id: z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().min(1).max(255),
  agentId: z.string().uuid().optional(),
  requiresCapabilities: z.array(z.string()).optional(),
  taskInput: TaskInputSchema,
  dependencies: z.array(z.string()).max(50),
  condition: WorkflowNodeConditionSchema.optional(),
  timeout: z.number().int().positive().max(3600000).optional(),
  retryPolicy: z.object({
    maxRetries: z.number().int().min(0).max(10),
    backoffMs: z.number().int().positive().max(60000),
  }).optional(),
});

export const WorkflowEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  condition: z.string().optional(),
});

export const WorkflowDefinitionSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(5000).optional(),
  nodes: z.array(WorkflowNodeSchema).min(1).max(100),
  edges: z.array(WorkflowEdgeSchema).optional(),
  timeout: z.number().int().positive().max(86400000).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const WorkflowIdSchema = z.string().uuid();

export const WorkflowExecutionIdSchema = z.string().uuid();

// ============================================================================
// Query/Filter Schemas
// ============================================================================

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().max(10000).optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const AgentFilterSchema = PaginationSchema.extend({
  status: z.enum(['idle', 'busy', 'offline', 'error']).optional(),
  capability: z.string().optional(),
});

export const TaskFilterSchema = PaginationSchema.extend({
  status: z.enum(['pending', 'queued', 'running', 'completed', 'failed', 'cancelled']).optional(),
  priority: TaskPrioritySchema.optional(),
  agentId: z.string().uuid().optional(),
});

// ============================================================================
// Utility Functions
// ============================================================================

export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
    const error = new Error(`Validation failed: ${errors}`) as Error & { code: string; statusCode: number };
    error.code = 'VALIDATION_ERROR';
    error.statusCode = 400;
    throw error;
  }
  return result.data;
}
