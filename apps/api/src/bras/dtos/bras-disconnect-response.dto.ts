import { ApiProperty } from '@nestjs/swagger';

export class BrasDisconnectResponseDto {
  @ApiProperty({
    description: 'ID da tarefa de desconexão, para consulta posterior',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: String,
    nullable: false,
  })
  task_id: string;
}
