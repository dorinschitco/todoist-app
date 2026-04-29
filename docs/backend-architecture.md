# Simple To Do List App Backend Architecture Document

**Version:** 1.0
**Date:** 2025-10-28
**Status:** ✅ Complete

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-10-28 | 1.0 | Initial backend architecture creation | Winston (Architect) |

---

## Introduction

This document outlines the backend architecture for the Simple To Do List App. While the original PRD specified a frontend-only application with Local Storage, this backend provides:

- **Persistent storage** across devices and browsers
- **Multi-user support** with authentication
- **RESTful API** for frontend consumption
- **Scalable infrastructure** for future enhancements

**Technology Stack:**
- **Framework:** NestJS (Node.js/TypeScript)
- **Database:** PostgreSQL
- **Containerization:** Docker & Docker Compose
- **Platform:** Linux

---

## High Level Architecture

### Technical Summary

The backend follows a **layered monolithic architecture** using NestJS framework with TypeScript. The system provides a RESTful API for task management with PostgreSQL as the persistence layer. All services run in Docker containers orchestrated by Docker Compose, ensuring consistent development and deployment environments across Linux platforms.

Key architectural decisions:
- **Monolithic structure** for simplicity and rapid development
- **Repository pattern** for data access abstraction
- **JWT authentication** for stateless user sessions
- **Docker containerization** for environment consistency

### Architectural Style

**Monolithic Layered Architecture** with clear separation of concerns:

```
├── Presentation Layer (Controllers)
├── Business Logic Layer (Services)
├── Data Access Layer (Repositories)
└── Database Layer (PostgreSQL)
```

**Rationale:**
- Simple to develop and deploy for MVP scope
- Single deployment unit reduces operational complexity
- Clear layer boundaries facilitate testing and maintenance
- Easy to extract into microservices later if needed

### High Level System Diagram

```mermaid
graph TB
    Client[React Frontend]
    API[NestJS API Server]
    DB[(PostgreSQL Database)]
    Redis[(Redis Cache)]

    Client -->|HTTP/REST| API
    API -->|TypeORM| DB
    API -->|Cache| Redis

    subgraph "Docker Compose Environment"
        API
        DB
        Redis
    end
```

### Architectural Patterns

**1. Layered Architecture**
- Controllers handle HTTP requests/responses
- Services contain business logic
- Repositories manage data persistence
- DTOs for data validation and transformation

**Rationale:** Clear separation of concerns, testability, NestJS best practices

**2. Repository Pattern**
- Abstract database operations behind repository interfaces
- TypeORM repositories for entity management
- Custom repositories for complex queries

**Rationale:** Enables unit testing with mocks, potential database migration flexibility

**3. Dependency Injection**
- NestJS built-in DI container
- Constructor injection for all dependencies
- Interface-based dependencies for loose coupling

**Rationale:** Improves testability, reduces coupling, aligns with NestJS architecture

**4. DTO (Data Transfer Objects)**
- class-validator for request validation
- class-transformer for serialization
- Separate DTOs for requests and responses

**Rationale:** Type safety, automatic validation, API documentation

---

## Tech Stack

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|-----------|---------|---------|-----------|
| **Language** | TypeScript | 5.3.3 | Primary development language | Type safety, excellent tooling, NestJS requirement |
| **Runtime** | Node.js | 20.11.0 LTS | JavaScript runtime | LTS stability, async I/O performance, npm ecosystem |
| **Framework** | NestJS | 10.3.2 | Backend framework | Enterprise architecture, built-in DI, TypeScript-first, modular design |
| **ORM** | TypeORM | 0.3.20 | Database ORM | TypeScript support, migrations, NestJS integration, Active Record/Data Mapper patterns |
| **Database** | PostgreSQL | 16.1 | Primary database | ACID compliance, JSON support, reliability, open-source |
| **Cache** | Redis | 7.2 | Session store & caching | Fast in-memory storage, session management, future caching layer |
| **Validation** | class-validator | 0.14.1 | Input validation | Decorator-based validation, NestJS integration |
| **Authentication** | Passport.js | 0.7.0 | Auth middleware | Strategy pattern, JWT support, NestJS @nestjs/passport module |
| **JWT** | jsonwebtoken | 9.0.2 | Token generation | Industry standard, stateless auth |
| **Password Hashing** | bcrypt | 5.1.1 | Password encryption | Adaptive hashing, salt generation, security standard |
| **API Documentation** | Swagger/OpenAPI | 3.0 | API documentation | Auto-generated docs, interactive testing, @nestjs/swagger |
| **Testing** | Jest | 29.7.0 | Unit & integration testing | Built into NestJS, mocking support, coverage reports |
| **Container** | Docker | 24.0+ | Containerization | Consistent environments, isolation, Linux support |
| **Orchestration** | Docker Compose | 2.23+ | Multi-container orchestration | Simple local development, service dependencies |
| **Linting** | ESLint | 8.56.0 | Code quality | TypeScript support, configurable rules |
| **Formatting** | Prettier | 3.2.4 | Code formatting | Consistent style, integrates with ESLint |

### Infrastructure

**Development Environment:**
- Docker Compose manages all services locally
- Hot reload for development (nodemon)
- PostgreSQL and Redis in containers
- Persistent volumes for data

**Production Deployment:**
- Docker containers on Linux server
- PostgreSQL managed database (optional)
- Redis cluster (optional for scaling)
- Nginx reverse proxy
- PM2 or Docker Swarm for process management

---

## Data Models

### Task Entity

**Purpose:** Represents a single todo task with ownership and completion tracking.

**Attributes:**
- `id`: UUID - Primary key, generated automatically
- `title`: string (max 255 chars) - Task description
- `completed`: boolean - Completion status (default: false)
- `userId`: UUID - Foreign key to User entity
- `createdAt`: timestamp - Auto-generated creation time
- `updatedAt`: timestamp - Auto-updated modification time

**Relationships:**
- Many-to-One with User (each task belongs to one user)

**Indexes:**
- Primary: `id`
- Foreign key: `userId`
- Composite: `(userId, createdAt)` for efficient user task queries

---

### User Entity

**Purpose:** Represents a registered user with authentication credentials.

**Attributes:**
- `id`: UUID - Primary key, generated automatically
- `email`: string (unique, max 255 chars) - User email for login
- `password`: string (hashed) - Bcrypt hashed password
- `name`: string (max 100 chars, optional) - Display name
- `createdAt`: timestamp - Registration time
- `updatedAt`: timestamp - Last profile update

**Relationships:**
- One-to-Many with Task (user has many tasks)

**Indexes:**
- Primary: `id`
- Unique: `email`

**Security:**
- Password stored as bcrypt hash (never plaintext)
- Email validation before storage

---

## Database Schema

### PostgreSQL DDL

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT false,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_user_created ON tasks(user_id, created_at DESC);
CREATE INDEX idx_users_email ON users(email);
```

### TypeORM Entities

**User Entity:**
```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Task } from './task.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ length: 255 })
  password: string;

  @Column({ length: 100, nullable: true })
  name?: string;

  @OneToMany(() => Task, task => task.user)
  tasks: Task[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

**Task Entity:**
```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, user => user.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

---

## Components

### API Gateway (NestJS Application)

**Responsibility:** Entry point for all HTTP requests, routing, authentication, and response handling.

**Key Modules:**
- `AppModule` - Root module
- `AuthModule` - Authentication and registration
- `TasksModule` - Task CRUD operations
- `UsersModule` - User profile management

**Technology Stack:**
- NestJS framework with Express adapter
- Passport.js for authentication middleware
- class-validator for DTO validation
- @nestjs/swagger for API documentation

---

### Auth Service

**Responsibility:** User registration, login, JWT token generation/validation.

**Key Interfaces:**
- `POST /auth/register` - User registration
- `POST /auth/login` - User login (returns JWT)
- `GET /auth/profile` - Get current user (requires JWT)

**Dependencies:**
- UsersService for user management
- bcrypt for password hashing
- jsonwebtoken for JWT operations

---

### Tasks Service

**Responsibility:** Business logic for task management (CRUD operations).

**Key Interfaces:**
- `GET /tasks` - List all user tasks
- `POST /tasks` - Create new task
- `GET /tasks/:id` - Get single task
- `PATCH /tasks/:id` - Update task (title, completed)
- `DELETE /tasks/:id` - Delete task

**Dependencies:**
- TaskRepository (TypeORM)
- JWT auth guard for user context

**Business Rules:**
- Users can only access their own tasks
- Task title required, max 255 characters
- Newest tasks returned first (ORDER BY created_at DESC)

---

### Users Service

**Responsibility:** User account management and profile operations.

**Key Interfaces:**
- `findByEmail(email)` - Find user by email
- `findById(id)` - Find user by ID
- `create(userData)` - Create new user
- `update(id, userData)` - Update user profile

**Dependencies:**
- UserRepository (TypeORM)

**Business Rules:**
- Email must be unique
- Password must be hashed before storage
- Email validation enforced

---

## REST API Specification

### Authentication Endpoints

**POST /auth/register**
```typescript
Request:
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"  // optional
}

Response (201):
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2025-10-28T10:00:00Z"
}
```

**POST /auth/login**
```typescript
Request:
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response (200):
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**GET /auth/profile**
```typescript
Headers:
Authorization: Bearer <access_token>

Response (200):
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2025-10-28T10:00:00Z"
}
```

---

### Task Endpoints

**GET /tasks**
```typescript
Headers:
Authorization: Bearer <access_token>

Query Parameters:
- completed?: boolean (filter by status)
- limit?: number (default: 100)
- offset?: number (default: 0)

Response (200):
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Buy groceries",
      "completed": false,
      "createdAt": "2025-10-28T10:00:00Z",
      "updatedAt": "2025-10-28T10:00:00Z"
    }
  ],
  "total": 1
}
```

**POST /tasks**
```typescript
Headers:
Authorization: Bearer <access_token>

Request:
{
  "title": "Buy groceries"
}

Response (201):
{
  "id": "uuid",
  "title": "Buy groceries",
  "completed": false,
  "createdAt": "2025-10-28T10:00:00Z",
  "updatedAt": "2025-10-28T10:00:00Z"
}
```

**GET /tasks/:id**
```typescript
Headers:
Authorization: Bearer <access_token>

Response (200):
{
  "id": "uuid",
  "title": "Buy groceries",
  "completed": false,
  "createdAt": "2025-10-28T10:00:00Z",
  "updatedAt": "2025-10-28T10:00:00Z"
}
```

**PATCH /tasks/:id**
```typescript
Headers:
Authorization: Bearer <access_token>

Request:
{
  "title": "Buy groceries and cook",  // optional
  "completed": true  // optional
}

Response (200):
{
  "id": "uuid",
  "title": "Buy groceries and cook",
  "completed": true,
  "createdAt": "2025-10-28T10:00:00Z",
  "updatedAt": "2025-10-28T11:00:00Z"
}
```

**DELETE /tasks/:id**
```typescript
Headers:
Authorization: Bearer <access_token>

Response (204): No Content
```

---

## Project Structure

```
todoist-app/
├── backend/
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── register.dto.ts
│   │   │   ├── guards/
│   │   │   │   └── jwt-auth.guard.ts
│   │   │   ├── strategies/
│   │   │   │   └── jwt.strategy.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   ├── tasks/
│   │   │   ├── dto/
│   │   │   │   ├── create-task.dto.ts
│   │   │   │   ├── update-task.dto.ts
│   │   │   │   └── task-response.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── task.entity.ts
│   │   │   ├── tasks.controller.ts
│   │   │   ├── tasks.service.ts
│   │   │   └── tasks.module.ts
│   │   ├── users/
│   │   │   ├── dto/
│   │   │   │   └── create-user.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── users.service.ts
│   │   │   └── users.module.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   │   └── current-user.decorator.ts
│   │   │   ├── filters/
│   │   │   │   └── http-exception.filter.ts
│   │   │   ├── interceptors/
│   │   │   │   └── transform.interceptor.ts
│   │   │   └── pipes/
│   │   │       └── validation.pipe.ts
│   │   ├── config/
│   │   │   ├── database.config.ts
│   │   │   └── jwt.config.ts
│   │   ├── migrations/
│   │   │   └── 1234567890-CreateTables.ts
│   │   ├── app.controller.ts
│   │   ├── app.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   │   ├── unit/
│   │   │   ├── auth.service.spec.ts
│   │   │   └── tasks.service.spec.ts
│   │   ├── integration/
│   │   │   └── tasks.e2e-spec.ts
│   │   └── jest-e2e.json
│   ├── .env.example
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── nest-cli.json
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   └── Dockerfile
├── docker-compose.yml
├── .dockerignore
└── README.md
```

### Module Organization

**Feature-based structure:**
- Each domain (auth, tasks, users) is a self-contained module
- Modules export services for use by other modules
- Common utilities in `common/` shared across modules
- Configuration centralized in `config/`

---

## Docker Configuration

### Docker Compose (docker-compose.yml)

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:16.1-alpine
    container_name: todoist-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: todoist
      POSTGRES_USER: todoist_user
      POSTGRES_PASSWORD: ${DB_PASSWORD:-changeme}
      PGDATA: /var/lib/postgresql/data/pgdata
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - todoist-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U todoist_user -d todoist"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis Cache
  redis:
    image: redis:7.2-alpine
    container_name: todoist-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - todoist-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # NestJS Backend API
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: development
    container_name: todoist-api
    restart: unless-stopped
    env_file:
      - ./backend/.env
    environment:
      NODE_ENV: development
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USERNAME: todoist_user
      DB_PASSWORD: ${DB_PASSWORD:-changeme}
      DB_DATABASE: todoist
      REDIS_HOST: redis
      REDIS_PORT: 6379
    ports:
      - "3000:3000"
    volumes:
      - ./backend:/app
      - /app/node_modules
    networks:
      - todoist-network
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    command: npm run start:dev

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local

networks:
  todoist-network:
    driver: bridge
```

### Backend Dockerfile

```dockerfile
# Multi-stage build for NestJS application

# Stage 1: Development
FROM node:20.11.0-alpine AS development

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Default command (can be overridden by docker-compose)
CMD ["npm", "run", "start:dev"]

# Stage 2: Build
FROM node:20.11.0-alpine AS build

WORKDIR /app

# Copy dependencies and source
COPY package*.json ./
COPY --from=development /app/node_modules ./node_modules
COPY . .

# Build application
RUN npm run build

# Remove dev dependencies
RUN npm ci --only=production && npm cache clean --force

# Stage 3: Production
FROM node:20.11.0-alpine AS production

WORKDIR /app

# Copy only necessary files
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

USER nestjs

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/main"]
```

### .dockerignore

```
node_modules
npm-debug.log
dist
.git
.gitignore
.env
.env.local
.vscode
.idea
*.md
test
coverage
.eslintrc.js
.prettierrc
```

---

## Environment Configuration

### Development (.env.example)

```bash
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=todoist_user
DB_PASSWORD=changeme
DB_DATABASE=todoist
DB_SYNCHRONIZE=false  # Use migrations instead
DB_LOGGING=true

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_TTL=3600

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Swagger
SWAGGER_ENABLED=true
SWAGGER_PATH=api/docs
```

### Production Environment Variables

**Required in production:**
- `JWT_SECRET` - Strong random string (min 32 chars)
- `DB_PASSWORD` - Strong database password
- `CORS_ORIGIN` - Production frontend URL
- `DB_HOST` - Production database host
- `NODE_ENV=production`

**Security recommendations:**
- Use environment variable management (AWS Secrets Manager, HashiCorp Vault)
- Never commit `.env` file
- Rotate JWT secret periodically
- Use strong, unique passwords

---

## Error Handling Strategy

### General Approach

**Error Model:** HTTP status codes with standardized error response format

```typescript
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title must not be empty"
    }
  ],
  "timestamp": "2025-10-28T10:00:00Z",
  "path": "/tasks"
}
```

**Exception Hierarchy:**
- `HttpException` - Base NestJS exception
- `BadRequestException` - 400 for validation errors
- `UnauthorizedException` - 401 for auth failures
- `ForbiddenException` - 403 for authorization failures
- `NotFoundException` - 404 for missing resources
- `ConflictException` - 409 for duplicate resources
- `InternalServerErrorException` - 500 for unexpected errors

### Logging Standards

**Library:** Winston logger with NestJS integration

**Log Levels:**
- `error` - Exceptions, critical failures
- `warn` - Degraded functionality, deprecated usage
- `info` - Important events (user login, task creation)
- `debug` - Detailed debugging information
- `verbose` - Very detailed tracing

**Required Context:**
- Request ID (correlation tracking)
- User ID (when authenticated)
- Timestamp
- HTTP method and path
- Error stack trace (error level only)

**Security:**
- Never log passwords or tokens
- Sanitize PII before logging
- Mask sensitive data (email partially: u***@example.com)

### Error Handling Patterns

**Database Errors:**
- Catch TypeORM exceptions
- Convert to appropriate HTTP exceptions
- Log full error details
- Return user-friendly message

**Validation Errors:**
- class-validator automatic validation
- ValidationPipe transforms to BadRequestException
- Detailed field-level error messages

**Authentication Errors:**
- JWT validation failures → 401 Unauthorized
- Missing token → 401 Unauthorized
- Invalid credentials → 401 Unauthorized with generic message (security)

**Authorization Errors:**
- User accessing other user's tasks → 403 Forbidden
- Missing required permissions → 403 Forbidden

---

## Security

### Input Validation

**Validation Library:** class-validator with class-transformer

**Validation Location:** Controller DTOs (entry point validation)

**Required Rules:**
- All external inputs MUST be validated
- Validation at API boundary before service layer
- Whitelist approach (strip unknown properties)
- Type coercion disabled for strict validation

**Example DTO:**
```typescript
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsBoolean } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;
}

export class UpdateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsOptional()
  title?: string;

  @IsBoolean()
  @IsOptional()
  completed?: boolean;
}
```

### Authentication & Authorization

**Auth Method:** JWT (JSON Web Tokens) with Passport.js

**Session Management:** Stateless JWT tokens (no server-side session storage)

**Required Patterns:**
- All protected routes use `@UseGuards(JwtAuthGuard)`
- JWT payload includes: `{ userId, email, iat, exp }`
- Token expiration: 7 days (configurable)
- Refresh tokens not implemented in MVP (future enhancement)

**Password Security:**
- bcrypt hashing with salt rounds = 10
- Passwords never logged or returned in responses
- Minimum password length: 8 characters (enforced by validation)

### Secrets Management

**Development:** `.env` file (never committed)

**Production:** Environment variables or secrets manager

**Code Requirements:**
- NEVER hardcode secrets
- Access via ConfigService only
- No secrets in logs or error messages
- JWT secret minimum 32 characters

### API Security

**Rate Limiting:** Not implemented in MVP (add @nestjs/throttler for production)

**CORS Policy:**
```typescript
// main.ts
app.enableCors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

**Security Headers:**
- Use Helmet middleware for secure headers
- Content-Security-Policy
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY

**HTTPS Enforcement:**
- Development: HTTP acceptable
- Production: Enforce HTTPS (reverse proxy level)

### Data Protection

**Encryption at Rest:** Database-level encryption (PostgreSQL)

**Encryption in Transit:** HTTPS (TLS 1.2+)

**PII Handling:**
- Email is PII - treat as sensitive
- Hash passwords immediately upon receipt
- No PII in logs (mask email addresses)

**Logging Restrictions:**
- Never log: passwords, JWT tokens, full email addresses
- Log only: partially masked emails (u***@example.com)

---

## Testing Strategy

### Testing Philosophy

**Approach:** Test-Driven Development (TDD) encouraged but not mandatory

**Coverage Goals:**
- Overall: > 80%
- Services: > 90%
- Controllers: > 70%
- Utilities: 100%

**Test Pyramid:**
- 70% Unit Tests
- 20% Integration Tests
- 10% E2E Tests

### Test Types

**Unit Tests:**
- **Framework:** Jest (built into NestJS)
- **File Convention:** `*.spec.ts` (co-located with source)
- **Location:** Next to source files
- **Mocking:** @nestjs/testing provides mocking utilities

**Example:**
```typescript
describe('TasksService', () => {
  let service: TasksService;
  let repository: Repository<Task>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<Repository<Task>>(getRepositoryToken(Task));
  });

  it('should create a task', async () => {
    const createTaskDto = { title: 'Test task' };
    const userId = 'user-uuid';

    jest.spyOn(repository, 'save').mockResolvedValue({
      id: 'task-uuid',
      ...createTaskDto,
      completed: false,
      userId,
    } as Task);

    const result = await service.create(createTaskDto, userId);

    expect(result.title).toBe('Test task');
    expect(repository.save).toHaveBeenCalled();
  });
});
```

**Integration Tests:**
- **Scope:** Database interactions, module integration
- **Location:** `test/integration/`
- **Test Infrastructure:** In-memory SQLite or Testcontainers PostgreSQL

**E2E Tests:**
- **Framework:** Supertest with Jest
- **Scope:** Full HTTP request/response cycle
- **Environment:** Test database
- **Location:** `test/e2e/`

**Example:**
```typescript
describe('Tasks (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get auth token
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' });

    authToken = response.body.access_token;
  });

  it('/tasks (POST)', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Test task' })
      .expect(201)
      .expect((res) => {
        expect(res.body.title).toBe('Test task');
        expect(res.body.completed).toBe(false);
      });
  });
});
```

### Test Commands

```bash
# Unit tests
npm test

# Unit tests with coverage
npm run test:cov

# E2E tests
npm run test:e2e

# Watch mode for development
npm run test:watch
```

---

## Deployment

### Docker Compose Commands

**Start all services:**
```bash
docker-compose up -d
```

**View logs:**
```bash
docker-compose logs -f api
```

**Stop services:**
```bash
docker-compose down
```

**Rebuild and restart:**
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

**Run migrations:**
```bash
docker-compose exec api npm run migration:run
```

### Database Migrations

**Create migration:**
```bash
npm run migration:create --name=CreateTasksTable
```

**Generate migration from entities:**
```bash
npm run migration:generate --name=UpdateSchema
```

**Run migrations:**
```bash
npm run migration:run
```

**Revert migration:**
```bash
npm run migration:revert
```

### Production Deployment Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Set strong `DB_PASSWORD`
- [ ] Configure `CORS_ORIGIN` to frontend URL
- [ ] Set `NODE_ENV=production`
- [ ] Disable `SWAGGER_ENABLED` (or protect endpoint)
- [ ] Set `DB_SYNCHRONIZE=false` (use migrations)
- [ ] Enable HTTPS
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up log aggregation
- [ ] Configure monitoring (health checks)
- [ ] Set up database backups
- [ ] Review security headers
- [ ] Test disaster recovery

---

## API Documentation

### Swagger/OpenAPI

**Access:** `http://localhost:3000/api/docs` (development)

**Configuration:**
```typescript
// main.ts
const config = new DocumentBuilder()
  .setTitle('Todo List API')
  .setDescription('Simple To Do List API documentation')
  .setVersion('1.0')
  .addBearerAuth()
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/docs', app, document);
```

**Decorators for documentation:**
```typescript
@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createTaskDto: CreateTaskDto) {
    // ...
  }
}
```

---

## Next Steps

### Frontend Integration

Update the React frontend to use the backend API instead of Local Storage:

1. **Add API client** (axios or fetch)
2. **Implement authentication flow** (login/register)
3. **Store JWT token** (localStorage or cookie)
4. **Update all task operations** to call API endpoints
5. **Add loading states** for async operations
6. **Handle API errors** gracefully
7. **Add JWT to request headers**

### Development Workflow

1. **Clone repository**
2. **Copy `.env.example` to `.env`**
3. **Start services:** `docker-compose up -d`
4. **Run migrations:** `docker-compose exec api npm run migration:run`
5. **Access API:** `http://localhost:3000`
6. **Access Swagger docs:** `http://localhost:3000/api/docs`

### Production Deployment

1. **Set up Linux server** (Ubuntu 22.04 LTS recommended)
2. **Install Docker and Docker Compose**
3. **Clone repository to server**
4. **Configure production environment variables**
5. **Set up Nginx reverse proxy**
6. **Configure SSL/TLS certificates** (Let's Encrypt)
7. **Run migrations:** `docker-compose exec api npm run migration:run`
8. **Start services:** `docker-compose up -d`
9. **Set up monitoring** (Prometheus, Grafana)
10. **Configure automated backups** (PostgreSQL)

---

**Architecture Document Status:** ✅ Complete

**Document Version:** 1.0
**Last Updated:** 2025-10-28
**Next Phase:** Begin Backend Development & Frontend Integration

---