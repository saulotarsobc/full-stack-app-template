import { ApiProperty } from "@nestjs/swagger";

export class UserUpdateResponseDto {
  @ApiProperty({ description: "Identificador do usuário", type: Number, example: 42 })
  id: number;

  @ApiProperty({ description: "Nome do usuário", type: String, example: "Jane Doe" })
  name: string;

  @ApiProperty({ description: "E-mail do usuário", type: String, example: "jane@mail.com" })
  email: string;

  @ApiProperty({ description: "Identificador do grupo do usuário", type: Number, example: 1 })
  group_id: number;

  @ApiProperty({
    description: "Data de criação do usuário",
    type: String,
    format: "date-time",
    example: "2026-01-01T12:00:00.000Z",
  })
  createdAt: string;

  @ApiProperty({
    description: "Data da última atualização do usuário",
    type: String,
    format: "date-time",
    example: "2026-01-02T12:00:00.000Z",
  })
  updatedAt: string;
}
