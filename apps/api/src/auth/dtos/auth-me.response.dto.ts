import { ApiProperty } from "@nestjs/swagger";
import { AuthMeGroupDto } from "./auth-me-group.dto";

export class AuthMeResponseDto {
  @ApiProperty({ description: "Identificador do usuário", type: Number, example: 42 })
  id: number;

  @ApiProperty({ description: "Nome do usuário", type: String, example: "Ana" })
  name: string;

  @ApiProperty({ description: "E-mail do usuário", type: String, example: "ana@example.com" })
  email: string;

  @ApiProperty({
    description: "Grupo ao qual o usuário pertence",
    type: AuthMeGroupDto,
    nullable: true,
    example: { id: 1, name: "Administradores" },
  })
  group: AuthMeGroupDto | null;

  @ApiProperty({
    description: "Chaves de permissão efetivas do usuário",
    type: [String],
    example: ["users.get"],
  })
  permissions: string[];
}
