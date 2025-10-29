import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

describe('TasksService', () => {
  let service: TasksService;
  let repository: Repository<Task>;

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const userId = '123e4567-e89b-12d3-a456-426614174000';
  const otherUserId = '987e6543-e21b-12d3-a456-426614174000';

  const mockTask = {
    id: 'task-id-123',
    title: 'Test Task',
    completed: false,
    userId: userId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<Repository<Task>>(getRepositoryToken(Task));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create a new task', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'New Task',
      };

      const createdTask = {
        ...mockTask,
        title: createTaskDto.title,
      };

      mockRepository.create.mockReturnValue(createdTask);
      mockRepository.save.mockResolvedValue(createdTask);

      const result = await service.create(userId, createTaskDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createTaskDto,
        userId,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(createdTask);
      expect(result).toEqual(createdTask);
    });

    it('should create task with correct userId', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'User Specific Task',
      };

      mockRepository.create.mockReturnValue(mockTask);
      mockRepository.save.mockResolvedValue(mockTask);

      await service.create(userId, createTaskDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        title: createTaskDto.title,
        userId,
      });
    });
  });

  describe('findAll', () => {
    it('should return all tasks for a user ordered by createdAt DESC', async () => {
      const tasks = [mockTask, { ...mockTask, id: 'task-2' }];
      mockRepository.find.mockResolvedValue(tasks);

      const result = await service.findAll(userId);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(tasks);
    });

    it('should return empty array when user has no tasks', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll(userId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a task when found and user owns it', async () => {
      mockRepository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne(mockTask.id, userId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockTask.id },
      });
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      const taskId = 'nonexistent-task';
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(taskId, userId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne(taskId, userId)).rejects.toThrow(
        `Task with ID ${taskId} not found`,
      );
    });

    it('should throw ForbiddenException when user does not own the task', async () => {
      const taskOwnedByOther = {
        ...mockTask,
        userId: otherUserId,
      };
      mockRepository.findOne.mockResolvedValue(taskOwnedByOther);

      await expect(service.findOne(mockTask.id, userId)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.findOne(mockTask.id, userId)).rejects.toThrow(
        'You do not have permission to access this task',
      );
    });
  });

  describe('update', () => {
    it('should successfully update a task', async () => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Title',
        completed: true,
      };

      const updatedTask = {
        ...mockTask,
        ...updateTaskDto,
      };

      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue(updatedTask);

      const result = await service.update(mockTask.id, userId, updateTaskDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockTask.id },
      });
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockTask,
        ...updateTaskDto,
      });
      expect(result).toEqual(updatedTask);
    });

    it('should update only provided fields', async () => {
      const updateTaskDto: UpdateTaskDto = {
        completed: true,
      };

      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue({
        ...mockTask,
        completed: true,
      });

      await service.update(mockTask.id, userId, updateTaskDto);

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockTask,
        completed: true,
      });
    });

    it('should throw NotFoundException when task not found', async () => {
      const updateTaskDto: UpdateTaskDto = { title: 'New Title' };
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('nonexistent-id', userId, updateTaskDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not own the task', async () => {
      const updateTaskDto: UpdateTaskDto = { title: 'New Title' };
      const taskOwnedByOther = {
        ...mockTask,
        userId: otherUserId,
      };
      mockRepository.findOne.mockResolvedValue(taskOwnedByOther);

      await expect(
        service.update(mockTask.id, userId, updateTaskDto),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should successfully remove a task', async () => {
      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.remove.mockResolvedValue(mockTask);

      await service.remove(mockTask.id, userId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockTask.id },
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('nonexistent-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user does not own the task', async () => {
      const taskOwnedByOther = {
        ...mockTask,
        userId: otherUserId,
      };
      mockRepository.findOne.mockResolvedValue(taskOwnedByOther);

      await expect(service.remove(mockTask.id, userId)).rejects.toThrow(
        ForbiddenException,
      );
      expect(mockRepository.remove).not.toHaveBeenCalled();
    });
  });
});