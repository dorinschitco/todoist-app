# Backend Test Documentation

## Test Coverage Summary

This document describes the comprehensive test suite for the Todo List Backend API (Epic 0: Backend API Infrastructure).

## Test Structure

```
backend/
├── src/
│   ├── users/
│   │   └── users.service.spec.ts         # Unit tests for Users service
│   ├── auth/
│   │   └── auth.service.spec.ts          # Unit tests for Auth service
│   └── tasks/
│       └── tasks.service.spec.ts         # Unit tests for Tasks service
└── test/
    ├── auth.e2e-spec.ts                   # E2E tests for Auth endpoints
    ├── tasks.e2e-spec.ts                  # E2E tests for Tasks endpoints
    └── jest-e2e.json                      # E2E test configuration
```

## Unit Tests

### UsersService (src/users/users.service.spec.ts)

**Test Coverage:**
- ✅ Service initialization
- ✅ User creation with password hashing (10 rounds)
- ✅ Duplicate email detection (throws ConflictException)
- ✅ Find user by email (success and not found)
- ✅ Find user by ID (success and not found)
- ✅ Password validation (correct and incorrect passwords)

**Test Count:** 9 tests

**Key Scenarios:**
- Creates users with properly hashed passwords
- Prevents duplicate email registration
- Returns null for non-existent users
- Validates passwords using bcryptjs

---

### AuthService (src/auth/auth.service.spec.ts)

**Test Coverage:**
- ✅ Service initialization
- ✅ User registration with JWT token generation
- ✅ Registration error propagation
- ✅ Successful login with valid credentials
- ✅ Login rejection for non-existent users (UnauthorizedException)
- ✅ Login rejection for invalid passwords (UnauthorizedException)
- ✅ User validation by ID (success and failure)

**Test Count:** 7 tests

**Key Scenarios:**
- Registers users and returns JWT tokens
- Validates credentials during login
- Returns proper error messages for invalid login attempts
- Verifies JWT payload contains user ID and email

---

### TasksService (src/tasks/tasks.service.spec.ts)

**Test Coverage:**
- ✅ Service initialization
- ✅ Task creation with user association
- ✅ Find all tasks for a user (ordered by creation date DESC)
- ✅ Find single task with ownership validation
- ✅ Task ownership validation (throws ForbiddenException)
- ✅ Task not found handling (throws NotFoundException)
- ✅ Task update with ownership validation
- ✅ Partial task updates (title only, completed only, both)
- ✅ Task deletion with ownership validation

**Test Count:** 14 tests

**Key Scenarios:**
- Creates tasks associated with specific users
- Returns only tasks belonging to the authenticated user
- Prevents users from accessing other users' tasks
- Validates ownership before update or delete operations
- Throws appropriate exceptions for unauthorized access

---

## E2E (End-to-End) Tests

### Auth Endpoints (test/auth.e2e-spec.ts)

**Test Coverage:**

#### POST /api/v1/auth/register
- ✅ Successful user registration (201)
- ✅ Returns JWT token and user object
- ✅ Prevents duplicate email registration (409)
- ✅ Validates email format (400)
- ✅ Validates password minimum length (400)
- ✅ Requires email field (400)
- ✅ Requires password field (400)

#### POST /api/v1/auth/login
- ✅ Successful login with correct credentials (200)
- ✅ Returns JWT token and user object
- ✅ Rejects incorrect password (401)
- ✅ Rejects non-existent email (401)
- ✅ Validates email format (400)

#### GET /api/v1/auth/profile
- ✅ Returns user profile with valid JWT (200)
- ✅ Excludes password from response
- ✅ Rejects requests without token (401)
- ✅ Rejects requests with invalid token (401)
- ✅ Rejects requests with malformed token (401)

**Test Count:** 17 tests

---

### Tasks Endpoints (test/tasks.e2e-spec.ts)

**Test Coverage:**

#### POST /api/v1/tasks
- ✅ Creates task successfully with authentication (201)
- ✅ Returns task with ID, title, completed status, timestamps
- ✅ Rejects unauthenticated requests (401)
- ✅ Validates required title field (400)
- ✅ Validates title max length (255 characters) (400)

#### GET /api/v1/tasks
- ✅ Returns all tasks for authenticated user (200)
- ✅ Returns only tasks belonging to the user
- ✅ Returns empty array when user has no tasks (200)
- ✅ Rejects unauthenticated requests (401)

#### GET /api/v1/tasks/:id
- ✅ Returns task by ID for owner (200)
- ✅ Prevents accessing another user's task (403)
- ✅ Returns not found for non-existent task (404)
- ✅ Rejects unauthenticated requests (401)

#### PATCH /api/v1/tasks/:id
- ✅ Updates task title successfully (200)
- ✅ Updates task completed status successfully (200)
- ✅ Updates multiple fields simultaneously (200)
- ✅ Prevents updating another user's task (403)
- ✅ Returns not found for non-existent task (404)
- ✅ Rejects unauthenticated requests (401)
- ✅ Validates field constraints (400)

#### DELETE /api/v1/tasks/:id
- ✅ Deletes task successfully (204)
- ✅ Verifies task is actually deleted
- ✅ Prevents deleting another user's task (403)
- ✅ Returns not found for non-existent task (404)
- ✅ Rejects unauthenticated requests (401)

**Test Count:** 24 tests

---

## Total Test Count

| Test Type | Count | Coverage |
|-----------|-------|----------|
| Unit Tests (Users) | 9 | Service layer |
| Unit Tests (Auth) | 7 | Service layer |
| Unit Tests (Tasks) | 14 | Service layer |
| E2E Tests (Auth) | 17 | API endpoints |
| E2E Tests (Tasks) | 24 | API endpoints |
| **Total** | **71 tests** | **Complete backend coverage** |

---

## Running Tests

### Run All Unit Tests
```bash
npm test
```

### Run Unit Tests in Watch Mode
```bash
npm run test:watch
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Run Tests with Coverage
```bash
npm run test:cov
```

---

## Test Quality Standards

### Unit Tests
- ✅ Mock external dependencies (Repository, JwtService)
- ✅ Test success and failure scenarios
- ✅ Verify method calls with correct parameters
- ✅ Test error handling and exception throwing
- ✅ Clear test names describing expected behavior
- ✅ Arrange-Act-Assert pattern

### E2E Tests
- ✅ Full application context with database
- ✅ Real HTTP requests via supertest
- ✅ Database cleanup before/after tests
- ✅ Test authentication flows
- ✅ Test authorization and ownership validation
- ✅ Verify HTTP status codes and response bodies
- ✅ Test validation errors

---

## Security Testing Coverage

### Authentication Security
- ✅ Password hashing with bcryptjs (10 rounds)
- ✅ JWT token generation and validation
- ✅ Protected routes require valid JWT
- ✅ Invalid/expired tokens rejected
- ✅ Malformed authorization headers rejected

### Authorization Security
- ✅ Users can only access their own tasks
- ✅ 403 Forbidden returned for unauthorized access
- ✅ Task ownership validated on all operations
- ✅ User ID from JWT used for authorization

### Input Validation
- ✅ Email format validation
- ✅ Password minimum length (6 characters)
- ✅ Task title maximum length (255 characters)
- ✅ Required field validation
- ✅ Extra fields stripped (whitelist validation)

---

## Known Limitations

1. **Database State**: E2E tests require a test database. Tests clean up after themselves but run sequentially.
2. **Test Data**: Uses in-memory data for each test run. No persistent test data between runs.
3. **Performance**: E2E tests are slower than unit tests due to full application bootstrap.

---

## Test Maintenance

### Adding New Tests

When adding new features to the backend:

1. **Unit Tests**: Create `.spec.ts` files alongside services
2. **E2E Tests**: Add test cases to relevant e2e-spec.ts files
3. **Coverage**: Aim for >80% coverage on service layer
4. **Documentation**: Update this file with new test scenarios

### Test Organization

- Keep unit tests close to source code (`*.spec.ts` in src/)
- Keep E2E tests in `test/` directory
- Group related test scenarios with `describe` blocks
- Use clear, descriptive test names with `it` blocks

---

## Continuous Integration

These tests are designed to run in CI/CD pipelines:

```bash
# Install dependencies
npm install

# Run linting
npm run lint

# Run all tests
npm test

# Run E2E tests
npm run test:e2e

# Check coverage
npm run test:cov
```

---

## Test Results Interpretation

### Success Criteria
- ✅ All tests pass
- ✅ No TypeScript compilation errors
- ✅ >80% code coverage on services
- ✅ No security vulnerabilities

### Failure Handling
- Unit test failure → Check service logic
- E2E test failure → Check API endpoints and database
- Coverage below target → Add missing test scenarios
- Flaky tests → Review test isolation and cleanup

---

**Last Updated:** 2025-10-29
**Test Suite Version:** 1.0
**Backend API Version:** 1.0