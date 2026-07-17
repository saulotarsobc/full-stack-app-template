import { ApiProperty } from "@nestjs/swagger";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";

export class PermissionsResponseDto {
  @ApiProperty({
    enum: PERMISSION_KEY,
    isArray: true,
    description: "Chaves de permissão disponíveis para conceder a um grupo",
    example: [PERMISSION_KEY.USERS_GET, PERMISSION_KEY.USERS_POST],
  })
  permissions: string[];
}
