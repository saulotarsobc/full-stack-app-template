import { ApiProperty } from "@nestjs/swagger";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";

export class GroupResponseDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({ type: String, example: "admins" })
  name: string;

  @ApiProperty({ type: String, nullable: true })
  description: string | null;

  @ApiProperty({ type: Boolean, description: "Grupo protegido do sistema (não pode ser removido)" })
  isSystem: boolean;

  @ApiProperty({ enum: PERMISSION_KEY, isArray: true, description: "Permissões concedidas ao grupo" })
  permissions: string[];

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: string;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: string;
}
