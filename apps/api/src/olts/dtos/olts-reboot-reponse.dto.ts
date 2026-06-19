import { ApiProperty } from "@nestjs/swagger";

export class OltsRebootResponseDto {
  @ApiProperty({
    description: "ID da tarefa de reboot, para consulta posterior",
    example: "123e4567-e89b-12d3-a456-426614174000",
    type: String,
    nullable: false,
  })
  task_id: string;
}
