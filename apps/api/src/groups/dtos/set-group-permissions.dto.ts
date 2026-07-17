import { ApiProperty } from "@nestjs/swagger";
import { ArrayUnique, IsArray, IsEnum } from "class-validator";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";

export class SetGroupPermissionsDto {
  @ApiProperty({
    description: "Conjunto de chaves de permissão concedidas ao grupo (substitui as atuais)",
    enum: PERMISSION_KEY,
    isArray: true,
    example: [PERMISSION_KEY.GET_USERS, PERMISSION_KEY.POST_USERS],
  })
  @IsArray()
  @ArrayUnique()
  @IsEnum(PERMISSION_KEY, { each: true })
  permissionKeys: PERMISSION_KEY[];
}
