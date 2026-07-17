import { ApiProperty } from "@nestjs/swagger";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";

export class AuthMeGroupDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({ type: String, example: "root" })
  name: string;
}

export class AuthMeResponseDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({ type: String, example: "Root" })
  name: string;

  @ApiProperty({ type: String, example: "root@mail.com" })
  email: string;

  @ApiProperty({
    description: "Grupo ao qual o usuário pertence",
    type: AuthMeGroupDto,
    nullable: true,
  })
  group: AuthMeGroupDto | null;

  @ApiProperty({
    description: "Chaves de permissão efetivas do usuário",
    enum: PERMISSION_KEY,
    isArray: true,
    example: [PERMISSION_KEY.GET_USERS],
  })
  permissions: string[];
}
