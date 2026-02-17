# AgentFlow

**Agentic Orchestration Platform for Smaller AI Models**

AgentFlow is a SaaS platform designed to coordinate, manage, and optimize multi-agent workflows, with a focus on smaller language models (quantized, local, edge deployments).

## Features

- **Agent Manager**: Register, configure, and monitor AI agents
- **Task Orchestrator**: Queue, prioritize, and route tasks intelligently
- **Workflow Engine**: Define complex multi-step workflows (DAG-based)
- **Context Manager**: Shared memory and context between agents
- **Model Router**: Automatically route tasks to appropriate models based on complexity

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  Dashboard │ Agents │ Tasks │ Workflows │ Logs          │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Backend API                           │
├─────────────────────────────────────────────────────────┤
│  Agent Manager │ Task Orchestrator │ Workflow Engine    │
│  Context Manager │ Model Router │ Auth & Rate Limiting  │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Database                              │
│  PostgreSQL: Agents │ Tasks │ Workflows │ Logs          │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

- **Frontend**: Next.js 14+, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL
- **Queue**: Redis (task queue)
- **Deployment**: Docker, Kubernetes-ready

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 7+

### Installation

```bash
# Clone the repository
git clone https://gitlab.com/kaelvolt11/agentflow.git
cd agentflow

# Backend setup
cd backend
npm install
npm run dev

# Frontend setup (in new terminal)
cd ../frontend
npm install
npm run dev
```

### Environment Variables

Backend (`backend/.env`):
```
DATABASE_URL=postgresql://user:password@localhost:5432/agentflow
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-jwt-secret
PORT=3001
```

Frontend (`frontend/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## API Endpoints

### Agents
- `POST /api/agents` - Register new agent
- `GET /api/agents` - List all agents
- `GET /api/agents/:id` - Get agent details
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Remove agent

### Tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks` - List tasks
- `GET /api/tasks/:id` - Get task status
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Cancel task

### Workflows
- `POST /api/workflows` - Create workflow
- `GET /api/workflows` - List workflows
- `GET /api/workflows/:id` - Get workflow details
- `POST /api/workflows/:id/execute` - Execute workflow
- `DELETE /api/workflows/:id` - Delete workflow

## License

MIT
