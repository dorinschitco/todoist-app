# Todo List Backend API

Simple To Do List Backend API built with NestJS, PostgreSQL, and Docker.

## Tech Stack

- **Framework:** NestJS 10.3.2
- **Runtime:** Node.js 20.11.0 LTS
- **Database:** PostgreSQL 16.1
- **ORM:** TypeORM 0.3.20
- **Cache:** Redis 7.2
- **Authentication:** JWT with Passport.js
- **Documentation:** Swagger/OpenAPI
- **Containerization:** Docker & Docker Compose

## Prerequisites

- Docker >= 24.0
- Docker Compose >= 2.23
- Node.js >= 20.11.0 (for local development without Docker)

## Quick Start with Docker

### 1. Clone and Setup

```bash
# Navigate to project root
cd /home/dorin/projects/todoist-app

# Copy environment file (already done if you followed setup)
cp backend/.env.example backend/.env
```

### 2. Start All Services

```bash
# Start PostgreSQL, Redis, and NestJS API
docker-compose up -d

# View logs
docker-compose logs -f api
```

### 3. Install Dependencies (First Time)

```bash
# Install npm packages inside the container
docker-compose exec api npm install
```

### 4. Access the API

- **API Base:** http://localhost:3000/api/v1
- **Swagger Docs:** http://localhost:3000/api/docs
- **Health Check:** http://localhost:3000/api/v1/health

### 5. Stop Services

```bash
docker-compose down

# Stop and remove volumes (deletes database data)
docker-compose down -v
```

## Local Development (Without Docker)

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup PostgreSQL and Redis

Make sure PostgreSQL and Redis are running locally, then update `.env`:

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_user
DB_PASSWORD=your_password
DB_DATABASE=todoist

REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Run Development Server

```bash
npm run start:dev
```

## Available Scripts

```bash
# Development
npm run start:dev      # Start with hot reload
npm run start:debug    # Start in debug mode

# Production
npm run build          # Build for production
npm run start:prod     # Run production build

# Testing
npm test               # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Run tests with coverage
npm run test:e2e       # Run e2e tests

# Code Quality
npm run lint           # Run ESLint
npm run format         # Format code with Prettier

# Database Migrations
npm run migration:generate --name=MigrationName  # Generate migration
npm run migration:create --name=MigrationName    # Create empty migration
npm run migration:run                            # Run pending migrations
npm run migration:revert                         # Revert last migration
```

## Project Structure

```
backend/
├── src/
│   ├── auth/              # Authentication module
│   ├── tasks/             # Tasks CRUD module
│   ├── users/             # Users module
│   ├── common/            # Shared utilities
│   ├── config/            # Configuration files
│   ├── app.module.ts      # Root module
│   ├── app.controller.ts  # Health check controller
│   ├── app.service.ts     # App service
│   └── main.ts            # Application entry point
├── test/                  # Test files
├── .env                   # Environment variables (not committed)
├── .env.example           # Environment template
├── Dockerfile             # Docker configuration
├── package.json           # Dependencies and scripts
└── tsconfig.json          # TypeScript configuration
```

## Environment Variables

See `.env.example` for all available configuration options.

**Critical variables:**
- `JWT_SECRET` - Change in production!
- `DB_PASSWORD` - Change in production!
- `CORS_ORIGIN` - Set to your frontend URL

## API Endpoints (Planned)

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get JWT token
- `GET /api/v1/auth/profile` - Get current user profile

### Tasks
- `GET /api/v1/tasks` - List all user tasks
- `POST /api/v1/tasks` - Create new task
- `GET /api/v1/tasks/:id` - Get single task
- `PATCH /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task

## Docker Commands Reference

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f [service]

# Execute commands in container
docker-compose exec api [command]

# Rebuild containers
docker-compose build

# Restart single service
docker-compose restart api

# Access PostgreSQL
docker-compose exec postgres psql -U todoist_user -d todoist

# Access Redis CLI
docker-compose exec redis redis-cli
```

## Database Migrations

When you modify entities, create and run migrations:

```bash
# Generate migration from entity changes
docker-compose exec api npm run migration:generate --name=UpdateSchema

# Run migrations
docker-compose exec api npm run migration:run

# Revert last migration
docker-compose exec api npm run migration:revert
```

## Troubleshooting

### Port Already in Use

If port 3000, 5432, or 6379 is already in use:

1. Stop conflicting services
2. Or change ports in `docker-compose.yml`

### Database Connection Failed

1. Ensure PostgreSQL container is running: `docker-compose ps`
2. Check database credentials in `.env`
3. View PostgreSQL logs: `docker-compose logs postgres`

### Hot Reload Not Working

1. Ensure volume mounts are correct in `docker-compose.yml`
2. Restart the api service: `docker-compose restart api`

### Cannot Install Dependencies

If `npm install` fails inside container:

```bash
# Remove node_modules and reinstall
docker-compose exec api rm -rf node_modules
docker-compose exec api npm install
```

## Next Steps

1. ✅ **Setup Complete** - Docker environment is ready
2. ⏭️  **Implement Auth Module** - User registration and JWT authentication
3. ⏭️  **Implement Tasks Module** - CRUD operations for tasks
4. ⏭️  **Write Tests** - Unit and integration tests
5. ⏭️  **Frontend Integration** - Connect React frontend to API

## Documentation

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Backend Architecture](../docs/backend-architecture.md)

## License

MIT