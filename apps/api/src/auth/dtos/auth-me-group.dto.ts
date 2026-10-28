import { ApiProperty } from "@nestjs/swagger";

export class AuthMeGroupDto {
  @ApiProperty({ description: "Identificador do grupo", type: Number, example: 1 })
  id: number;

  @ApiProperty({ description: "Nome do grupo", type: String, example: "Administradores" })
  name: string;
}
