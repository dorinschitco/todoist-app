# Simple To Do List App

A full-stack todo list application with React frontend and NestJS backend.

## Project Overview

This is a simple, production-ready todo list application demonstrating modern full-stack development practices with:

- **Frontend:** React 18+ with Vite, CSS Modules
- **Backend:** NestJS with TypeScript
- **Database:** PostgreSQL 16
- **Cache:** Redis 7
- **Infrastructure:** Docker & Docker Compose for Linux

## Quick Start

### Prerequisites

- Docker >= 24.0
- Docker Compose >= 2.23
- Node.js >= 20.11.0 (optional, for local development)

### Start the Backend

```bash
# From project root
docker-compose up -d

# Install backend dependencies (first time only)
docker-compose exec api npm install

# View logs
docker-compose logs -f api
```

**Backend will be available at:**
- API: http://localhost:3000/api/v1
- Swagger Docs: http://localhost:3000/api/docs

### Start the Frontend

```bash
# Navigate to frontend directory (when implemented)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend will be available at:** http://localhost:5173

## Project Structure

```
todoist-app/
├── backend/                  # NestJS backend API
│   ├── src/                 # Source code
│   ├── Dockerfile           # Backend container config
│   ├── package.json         # Backend dependencies
│   └── README.md            # Backend documentation
├── docs/                    # Project documentation
│   ├── brief.md            # Project brief
│   ├── prd.md              # Product requirements
│   ├── ui-architecture.md  # Frontend architecture
│   └── backend-architecture.md  # Backend architecture
├── docker-compose.yml       # Multi-container orchestration
└── README.md               # This file
```

## Tech Stack

### Backend
- **Framework:** NestJS 10.3.2
- **Language:** TypeScript 5.3.3
- **Runtime:** Node.js 20.11.0 LTS
- **Database:** PostgreSQL 16.1
- **ORM:** TypeORM 0.3.20
- **Cache:** Redis 7.2
- **Authentication:** JWT with Passport.js
- **Validation:** class-validator
- **Documentation:** Swagger/OpenAPI

### Frontend (Planned)
- **Framework:** React 18+
- **Build Tool:** Vite 5+
- **Styling:** CSS Modules
- **State:** React Hooks
- **Testing:** Jest + React Testing Library

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Project Brief](./docs/brief.md)** - Initial project scope and goals
- **[PRD](./docs/prd.md)** - Product requirements with user stories
- **[Frontend Architecture](./docs/ui-architecture.md)** - React app architecture
- **[Backend Architecture](./docs/backend-architecture.md)** - NestJS API architecture
- **[Backend README](./backend/README.md)** - Backend setup and development guide

## API Endpoints

### Health Check
- `GET /api/v1` - Welcome message
- `GET /api/v1/health` - Health status

### Authentication (To Be Implemented)
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login (returns JWT)
- `GET /api/v1/auth/profile` - Get current user

### Tasks (To Be Implemented)
- `GET /api/v1/tasks` - List all user tasks
- `POST /api/v1/tasks` - Create new task
- `GET /api/v1/tasks/:id` - Get single task
- `PATCH /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task

## Development Status

### ✅ Completed
- [x] Project setup and documentation
- [x] Backend architecture design
- [x] Frontend architecture design
- [x] Docker Compose configuration
- [x] NestJS project scaffolding
- [x] Basic health check endpoints

### 🚧 In Progress
- [ ] Backend implementation (Auth, Tasks, Users modules)
- [ ] Database migrations
- [ ] Unit and integration tests
- [ ] Frontend implementation
- [ ] Frontend-Backend integration

### 📋 Planned
- [ ] Production deployment
- [ ] CI/CD pipeline
- [ ] Monitoring and logging
- [ ] Performance optimization

## Development Workflow

### Backend Development

```bash
# Start all services
docker-compose up -d

# View API logs
docker-compose logs -f api

# Run tests
docker-compose exec api npm test

# Run migrations
docker-compose exec api npm run migration:run

# Stop services
docker-compose down
```

### Database Access

```bash
# PostgreSQL CLI
docker-compose exec postgres psql -U todoist_user -d todoist

# Redis CLI
docker-compose exec redis redis-cli
```

## Environment Configuration

Copy `.env.example` files and configure:

```bash
# Backend environment
cp backend/.env.example backend/.env
```

**Important:** Change these values in production:
- `JWT_SECRET` - Use a strong random string
- `DB_PASSWORD` - Use a strong password
- `CORS_ORIGIN` - Set to your frontend URL

## Testing

### Backend Tests

```bash
# Unit tests
docker-compose exec api npm test

# E2E tests
docker-compose exec api npm run test:e2e

# Test coverage
docker-compose exec api npm run test:cov
```

## Deployment

### Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Set strong `DB_PASSWORD`
- [ ] Configure `CORS_ORIGIN` to production URL
- [ ] Set `NODE_ENV=production`
- [ ] Disable Swagger in production
- [ ] Enable HTTPS
- [ ] Set up reverse proxy (Nginx)
- [ ] Configure database backups
- [ ] Set up monitoring

### Docker Production Build

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production containers
docker-compose -f docker-compose.prod.yml up -d
```

## Contributing

1. Create a feature branch
2. Implement changes with tests
3. Run linting and formatting
4. Create a pull request

## Troubleshooting

### Services Won't Start

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs

# Rebuild containers
docker-compose down
docker-compose build
docker-compose up -d
```

### Port Conflicts

If ports 3000, 5432, or 6379 are in use:
1. Stop conflicting services
2. Or modify ports in `docker-compose.yml`

### Database Issues

```bash
# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
docker-compose exec api npm run migration:run
```

## License

MIT

## Support

For issues and questions:
- Check the documentation in `docs/`
- Review backend README: `backend/README.md`
- Check architecture documents for technical details

---

**Current Status:** Backend infrastructure complete, ready for feature implementation.

**Next Steps:** Implement Auth and Tasks modules according to the PRD user stories.