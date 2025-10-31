import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/users/entities/user.entity';
import { Task } from '../src/tasks/entities/task.entity';
import { Repository } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Load test environment variables
config({ path: join(__dirname, '..', '.env.test') });

describe('Tasks (e2e)', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let taskRepository: Repository<Task>;
  let user1Token: string;
  let user1Id: string;
  let user2Token: string;
  let user2Id: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // Set API prefix
    app.setGlobalPrefix('api/v1');

    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User),
    );
    taskRepository = moduleFixture.get<Repository<Task>>(
      getRepositoryToken(Task),
    );
  });

  afterAll(async () => {
    // Clean up database
    await taskRepository.query('DELETE FROM tasks');
    await userRepository.query('DELETE FROM users');
    await app.close();
  });

  beforeEach(async () => {
    // Clean database
    await taskRepository.query('DELETE FROM tasks');
    await userRepository.query('DELETE FROM users');

    // Create two test users
    const user1Response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'user1@example.com',
        password: 'password123',
      });

    user1Token = user1Response.body.access_token;
    user1Id = user1Response.body.user.id;

    const user2Response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'user2@example.com',
        password: 'password123',
      });

    user2Token = user2Response.body.access_token;
    user2Id = user2Response.body.user.id;
  });

  describe('/api/v1/tasks (POST)', () => {
    it('should create a new task successfully', () => {
      const createTaskDto = {
        title: 'Test Task',
      };

      return request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send(createTaskDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe(createTaskDto.title);
          expect(res.body.completed).toBe(false);
          expect(res.body).toHaveProperty('createdAt');
          expect(res.body).toHaveProperty('updatedAt');
        });
    });

    it('should return 401 without authentication', () => {
      const createTaskDto = {
        title: 'Test Task',
      };

      return request(app.getHttpServer())
        .post('/api/v1/tasks')
        .send(createTaskDto)
        .expect(401);
    });

    it('should return 400 when title is missing', () => {
      const createTaskDto = {};

      return request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send(createTaskDto)
        .expect(400);
    });

    it('should return 400 when title exceeds 255 characters', () => {
      const createTaskDto = {
        title: 'a'.repeat(256),
      };

      return request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send(createTaskDto)
        .expect(400);
    });
  });

  describe('/api/v1/tasks (GET)', () => {
    beforeEach(async () => {
      // Create tasks for user1
      await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'User1 Task 1' });

      await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'User1 Task 2' });

      // Create task for user2
      await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ title: 'User2 Task 1' });
    });

    it('should return all tasks for authenticated user', () => {
      return request(app.getHttpServer())
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(2);
          expect(res.body[0].title).toContain('User1');
          expect(res.body[1].title).toContain('User1');
        });
    });

    it('should return only tasks belonging to the authenticated user', () => {
      return request(app.getHttpServer())
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].title).toBe('User2 Task 1');
        });
    });

    it('should return empty array when user has no tasks', async () => {
      // Clean user1's tasks
      await taskRepository.query(`DELETE FROM tasks WHERE "userId" = '${user1Id}'`);

      return request(app.getHttpServer())
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(0);
        });
    });

    it('should return 401 without authentication', () => {
      return request(app.getHttpServer()).get('/api/v1/tasks').expect(401);
    });
  });

  describe('/api/v1/tasks/:id (GET)', () => {
    let taskId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Test Task' });

      taskId = response.body.id;
    });

    it('should return a task by id for the owner', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(taskId);
          expect(res.body.title).toBe('Test Task');
        });
    });

    it('should return 403 when accessing another user\'s task', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(403)
        .expect((res) => {
          expect(res.body.message).toContain('permission');
        });
    });

    it('should return 404 for non-existent task', () => {
      return request(app.getHttpServer())
        .get('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(404);
    });

    it('should return 401 without authentication', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/tasks/${taskId}`)
        .expect(401);
    });
  });

  describe('/api/v1/tasks/:id (PATCH)', () => {
    let taskId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Original Title' });

      taskId = response.body.id;
    });

    it('should update task title successfully', () => {
      const updateDto = {
        title: 'Updated Title',
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(taskId);
          expect(res.body.title).toBe('Updated Title');
          expect(res.body.completed).toBe(false);
        });
    });

    it('should update task completed status successfully', () => {
      const updateDto = {
        completed: true,
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.completed).toBe(true);
          expect(res.body.title).toBe('Original Title');
        });
    });

    it('should update both title and completed status', () => {
      const updateDto = {
        title: 'Updated Title',
        completed: true,
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.title).toBe('Updated Title');
          expect(res.body.completed).toBe(true);
        });
    });

    it('should return 403 when updating another user\'s task', () => {
      const updateDto = {
        title: 'Hacked Title',
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send(updateDto)
        .expect(403);
    });

    it('should return 404 for non-existent task', () => {
      const updateDto = {
        title: 'Updated Title',
      };

      return request(app.getHttpServer())
        .patch('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateDto)
        .expect(404);
    });

    it('should return 401 without authentication', () => {
      const updateDto = {
        title: 'Updated Title',
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .send(updateDto)
        .expect(401);
    });

    it('should return 400 with invalid data', () => {
      const updateDto = {
        title: 'a'.repeat(256), // Exceeds max length
      };

      return request(app.getHttpServer())
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateDto)
        .expect(400);
    });
  });

  describe('/api/v1/tasks/:id (DELETE)', () => {
    let taskId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Task to Delete' });

      taskId = response.body.id;
    });

    it('should delete task successfully', async () => {
      await request(app.getHttpServer())
        .delete(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(204);

      // Verify task is deleted
      return request(app.getHttpServer())
        .get(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(404);
    });

    it('should return 403 when deleting another user\'s task', () => {
      return request(app.getHttpServer())
        .delete(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(403);
    });

    it('should return 404 for non-existent task', () => {
      return request(app.getHttpServer())
        .delete('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(404);
    });

    it('should return 401 without authentication', () => {
      return request(app.getHttpServer())
        .delete(`/api/v1/tasks/${taskId}`)
        .expect(401);
    });
  });
});