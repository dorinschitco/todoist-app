import { ApiProperty } from '@nestjs/swagger';

export class TaskResponseDto {
  @ApiProperty({
    description: 'Task ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Task title',
    example: 'Buy groceries',
  })
  title: string;

  @ApiProperty({
    description: 'Task completion status',
    example: false,
  })
  completed: boolean;

  @ApiProperty({
    description: 'Task creation timestamp',
    example: '2025-10-29T12:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Task last update timestamp',
    example: '2025-10-29T12:30:00.000Z',
  })
  updatedAt: Date;
}