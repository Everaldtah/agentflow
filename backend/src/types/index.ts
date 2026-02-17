// Core type definitions for AgentFlow

// ============================================================================
// Agent Types
// ============================================================================

export type AgentStatus = 'idle' | 'busy' | 'offline' | 'error';
export type AgentCapability = 
  | 'text-generation' 
  | 'code-generation' 
  | 'image-analysis' 
  | 'data-processing'
  | 'web-search'
  | 'reasoning'
  | 'function-calling'
  | string;

export interface AgentConfig {
  name: string;
  description?: string;
  capabilities: AgentCapability[];
  endpoint?: string;
  model?: string;
  maxConcurrency?: number;
  timeout?: number;
  metadata?: Record<string, unknown>;
}

export interface Agent extends AgentConfig {
  id: string;
  status: AgentStatus;
  createdAt: Date;
  updatedAt: Date;
  lastHealthCheck?: Date;
  currentTasks: number;
}

export interface HealthCheckResult {
  agentId: string;
  healthy: boolean;
  latency?: number;
  error?: string;
  timestamp: Date;
}

// ============================================================================
// Task Types
// ============================================================================

export type TaskStatus = 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';

export interface TaskInput {
  query: string;
  context?: Record<string, unknown>;
  files?: Array<{
    name: string;
    content: string;
    mimeType: string;
  }>;
}

export interface TaskOutput {
  result: unknown;
  tokensUsed?: number;
  duration?: number;
}

export interface TaskDefinition {
  agentId?: string;
  input: TaskInput;
  priority?: TaskPriority;
  timeout?: number;
  metadata?: Record<string, unknown>;
  requiresCapabilities?: AgentCapability[];
}

export interface Task extends TaskDefinition {
  id: string;
  status: TaskStatus;
  output?: TaskOutput;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  retries: number;
  maxRetries: number;
}

export interface TaskQueueStats {
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

// ============================================================================
// Workflow Types
// ============================================================================

export type WorkflowNodeStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
export type WorkflowExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface WorkflowNode {
  id: string;
  name: string;
  agentId?: string;
  requiresCapabilities?: AgentCapability[];
  taskInput: TaskInput;
  dependencies: string[]; // Node IDs that must complete first
  condition?: {
    type: 'always' | 'on_success' | 'on_failure' | 'expression';
    expression?: string;
  };
  timeout?: number;
  retryPolicy?: {
    maxRetries: number;
    backoffMs: number;
  };
}

export interface WorkflowEdge {
  from: string;
  to: string;
  condition?: string;
}

export interface WorkflowDefinition {
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges?: WorkflowEdge[];
  timeout?: number;
  metadata?: Record<string, unknown>;
}

export interface WorkflowNodeExecution {
  nodeId: string;
  status: WorkflowNodeStatus;
  taskId?: string;
  output?: TaskOutput;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: WorkflowExecutionStatus;
  nodes: Map<string, WorkflowNodeExecution>;
  context: Record<string, unknown>;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

export interface Workflow extends WorkflowDefinition {
  id: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Context Types
// ============================================================================

export interface ContextEntry {
  key: string;
  value: unknown;
  scope: 'task' | 'workflow' | 'global';
  taskId?: string;
  workflowId?: string;
  expiresAt?: Date;
  createdAt: Date;
}

export interface SharedContext {
  workflowId?: string;
  taskId?: string;
  data: Map<string, unknown>;
}

// ============================================================================
// Model Router Types
// ============================================================================

export type ModelComplexity = 'simple' | 'medium' | 'complex' | 'expert';
export type ModelTier = 'fast' | 'balanced' | 'powerful';

export interface ModelConfig {
  name: string;
  provider: string;
  tier: ModelTier;
  capabilities: AgentCapability[];
  maxTokens: number;
  costPerToken?: number;
  avgLatency?: number;
}

export interface RoutingDecision {
  modelId: string;
  reason: string;
  complexity: ModelComplexity;
  estimatedTokens?: number;
  estimatedCost?: number;
}

export interface RoutingRules {
  patterns: Array<{
    pattern: RegExp;
    complexity: ModelComplexity;
    requiredCapabilities?: AgentCapability[];
  }>;
  defaults: {
    [key in ModelComplexity]: ModelTier;
  };
}

// ============================================================================
// API Types
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    timestamp: Date;
    requestId: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AppError extends Error {
  code: string;
  statusCode: number;
  details?: unknown;
}
