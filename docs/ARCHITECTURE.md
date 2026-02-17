# AgentFlow Architecture

## Overview

AgentFlow is an agentic orchestration platform designed specifically for smaller AI models (quantized, local, edge deployments). It provides intelligent task routing, workflow management, and context sharing to maximize the effectiveness of resource-constrained models.

## Design Philosophy

### Why Focus on Smaller Models?

Large language models (GPT-4, Claude) are powerful but:
- Expensive at scale
- Require cloud connectivity
- Have latency concerns
- Privacy implications

Smaller models (7B-13B parameters, quantized versions) offer:
- Cost efficiency
- Local/edge deployment
- Lower latency
- Privacy control

**AgentFlow bridges the gap** by orchestrating multiple smaller models to achieve complex tasks that would typically require larger models.

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Frontend (Next.js)                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │Dashboard │ │ Agents   │ │  Tasks   │ │Workflows │ │  Logs    │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API Gateway                                    │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Authentication │ Rate Limiting │ Request Validation │ Logging  │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        Core Services                                     │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │    Agent     │ │    Task      │ │  Workflow    │ │   Context    │    │
│  │   Manager    │ │ Orchestrator │ │   Engine     │ │   Manager    │    │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                     │
│  │    Model     │ │   Priority   │ │   Retry      │                     │
│  │   Router     │ │    Queue     │ │   Handler    │                     │
│  └──────────────┘ └──────────────┘ └──────────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        Data Layer                                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐          │
│  │   PostgreSQL    │  │      Redis      │  │  Object Storage │          │
│  │  (Persistent)   │  │  (Cache/Queue)  │  │   (Files/Logs)  │          │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Agent Manager

Responsible for registering, configuring, and monitoring AI agents.

```typescript
interface Agent {
  id: string;
  name: string;
  description?: string;
  capabilities: string[];        // e.g., ['code-generation', 'summarization']
  endpoint?: string;              // API endpoint for remote agents
  model?: string;                 // Model identifier
  maxConcurrency: number;         // Max parallel tasks
  timeout: number;                // Default timeout in ms
  status: 'idle' | 'busy' | 'offline' | 'error';
  metadata?: Record<string, any>;
}
```

**Key Features:**
- Health checking (heartbeat)
- Capability-based discovery
- Load balancing across agents
- Automatic failover

### 2. Task Orchestrator

Manages the lifecycle of individual tasks.

```typescript
interface Task {
  id: string;
  agentId?: string;               // Assigned agent (or auto-routed)
  input: {
    query: string;
    context?: Record<string, any>;
    files?: TaskFile[];
  };
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'critical';
  output?: any;
  error?: string;
  timing: {
    created: Date;
    started?: Date;
    completed?: Date;
  };
}
```

**Key Features:**
- Priority-based queuing
- Capability-based routing
- Timeout handling
- Result caching

### 3. Workflow Engine

Executes multi-step workflows defined as Directed Acyclic Graphs (DAGs).

```typescript
interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges?: WorkflowEdge[];
  status: 'idle' | 'running' | 'completed' | 'failed' | 'paused';
}

interface WorkflowNode {
  id: string;
  name: string;
  agentId?: string;
  requiresCapabilities?: string[];
  taskInput: TaskInput;
  dependencies: string[];         // Node IDs that must complete first
  condition?: {
    type: 'always' | 'on_success' | 'on_failure' | 'expression';
    expression?: string;
  };
  retryPolicy?: {
    maxRetries: number;
    backoffMs: number;
  };
}
```

**Key Features:**
- Parallel execution of independent nodes
- Conditional branching
- Retry policies
- Checkpoint/resume capability

### 4. Context Manager

Shares state and memory between agents in a workflow.

```typescript
interface SharedContext {
  workflowId: string;
  executionId: string;
  data: Record<string, any>;
  history: ContextUpdate[];
}

interface ContextUpdate {
  nodeId: string;
  timestamp: Date;
  key: string;
  value: any;
}
```

**Key Features:**
- Scoped contexts per workflow execution
- Versioned updates
- Context inheritance
- Cleanup on workflow completion

### 5. Model Router

Intelligently routes tasks to the most appropriate agent/model.

**Routing Strategy:**
1. **Capability Matching**: Required capabilities → agent lookup
2. **Complexity Analysis**: Simple tasks → smaller models, complex → capable models
3. **Load Balancing**: Distribute across available agents
4. **Cost Optimization**: Prefer cheaper models when sufficient

```typescript
interface RoutingDecision {
  taskId: string;
  selectedAgentId: string;
  reasoning: {
    capabilityMatch: number;      // 0-1 score
    loadScore: number;            // 0-1 (lower = better)
    complexityFit: number;        // 0-1 score
    costEfficiency: number;       // 0-1 score
  };
}
```

## Database Schema

### PostgreSQL Tables

```sql
-- Agents
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  capabilities TEXT[] NOT NULL,
  endpoint VARCHAR(500),
  model VARCHAR(255),
  max_concurrency INTEGER DEFAULT 1,
  timeout INTEGER DEFAULT 30000,
  status VARCHAR(50) DEFAULT 'idle',
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id),
  workflow_id UUID REFERENCES workflows(id),
  input JSONB NOT NULL,
  output JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  priority VARCHAR(50) DEFAULT 'normal',
  error TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP
);

-- Workflows
CREATE TABLE workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  definition JSONB NOT NULL,
  status VARCHAR(50) DEFAULT 'idle',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Workflow Executions
CREATE TABLE workflow_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID REFERENCES workflows(id),
  status VARCHAR(50) DEFAULT 'running',
  context JSONB,
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Task Logs
CREATE TABLE task_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id),
  level VARCHAR(50),
  message TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_agent ON tasks(agent_id);
CREATE INDEX idx_tasks_workflow ON tasks(workflow_id);
CREATE INDEX idx_task_logs_task ON task_logs(task_id);
```

## API Design

### REST Endpoints

#### Agents
- `POST /api/agents` - Register new agent
- `GET /api/agents` - List agents (with filtering)
- `GET /api/agents/:id` - Get agent details
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Remove agent
- `POST /api/agents/:id/heartbeat` - Agent health check

#### Tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks` - List tasks (with filtering)
- `GET /api/tasks/:id` - Get task status/details
- `PUT /api/tasks/:id` - Update task (internal)
- `DELETE /api/tasks/:id` - Cancel task
- `GET /api/tasks/:id/logs` - Get task logs

#### Workflows
- `POST /api/workflows` - Create workflow
- `GET /api/workflows` - List workflows
- `GET /api/workflows/:id` - Get workflow details
- `PUT /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow
- `POST /api/workflows/:id/execute` - Execute workflow
- `GET /api/workflows/:id/executions` - List executions
- `GET /api/executions/:id` - Get execution details

### WebSocket Events

For real-time updates:

```typescript
// Task events
task:created
task:started
task:completed
task:failed

// Workflow events
workflow:started
workflow:node:started
workflow:node:completed
workflow:completed
workflow:failed
```

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 14+
- **Cache/Queue**: Redis 7+
- **Validation**: Zod
- **Logging**: Pino

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: React Context / Zustand
- **Data Fetching**: SWR or TanStack Query

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Kubernetes (optional)
- **CI/CD**: GitLab CI

## Deployment

### Docker Compose (Development)

```yaml
services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_USER: agentflow
      POSTGRES_PASSWORD: agentflow_secret
      POSTGRES_DB: agentflow
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

### Kubernetes (Production)

- Horizontal Pod Autoscaling for backend
- Managed PostgreSQL (e.g., AWS RDS, Cloud SQL)
- Managed Redis (e.g., ElastiCache, Memorystore)
- Ingress with TLS termination

## Security Considerations

1. **Authentication**: JWT-based API authentication
2. **Authorization**: Role-based access control (RBAC)
3. **Input Validation**: All inputs validated with Zod schemas
4. **Rate Limiting**: Per-user and per-endpoint limits
5. **Secrets Management**: Environment variables, never in code
6. **Audit Logging**: All mutations logged

## Monitoring & Observability

1. **Metrics**: Prometheus-compatible metrics endpoint
2. **Logging**: Structured JSON logs with Pino
3. **Tracing**: OpenTelemetry integration (optional)
4. **Health Checks**: `/health` and `/ready` endpoints

## Future Enhancements

1. **Agent Marketplace**: Pre-configured agents for common tasks
2. **Visual Workflow Builder**: Drag-and-drop workflow designer
3. **A/B Testing**: Compare model outputs for quality
4. **Cost Tracking**: Per-task and per-workflow cost analysis
5. **Federated Agents**: Connect agents across different networks
