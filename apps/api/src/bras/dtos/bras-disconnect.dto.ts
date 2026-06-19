import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class BrasDisconnectDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'ID da BRAS onde o cliente está conectado',
    example: 'aaaa1111-2222-3333-4444-555555555555',
    type: String,
    nullable: false,
    required: true,
  })
  bras_id: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'ID do cliente a ser desconectado',
    example: 'bbbb2222-3333-4444-5555-666666666666',
    type: String,
    nullable: false,
    required: true,
  })
  client_id: string;
}
