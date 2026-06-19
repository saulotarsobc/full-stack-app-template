import { ApiProperty } from '@nestjs/swagger';

export class AppHealthResponseDto {
  @ApiProperty({
    description: 'Indica o status do serviço.',
    example: 'ok',
    type: String,
    required: true,
    nullable: false,
  })
  status: string;

  constructor(data: AppHealthResponseDto) {
    this.status = data.status;
  }
}
