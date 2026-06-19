import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class OltsProvisionDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'ID da OLT a ser provisionada',
    example: 'aaaa1111-2222-3333-4444-555555555555',
    type: String,
    nullable: false,
    required: true,
  })
  olt_id: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'ID da ONT a ser provisionada',
    example: 'bbbb2222-3333-4444-5555-666666666666',
    type: String,
    nullable: false,
    required: true,
  })
  ont_id: string;
}
