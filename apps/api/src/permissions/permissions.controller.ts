import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../auth/decorators/auth.decorator";
import { PERMISSION_KEY } from "../shared/enums/permission-key.enum";
import { PermissionsResponseDto } from "./dtos/permission.response.dto";
import { PermissionsService } from "./permissions.service";
import { PermissionsSwagger } from "./permissions.swagger";

@ApiTags(PermissionsSwagger.tag)
@Controller("permissions")
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @Auth(PERMISSION_KEY.GROUPS_GET)
  @PermissionsSwagger.findAll()
  findAll(): PermissionsResponseDto {
    return this.permissionsService.findAll();
  }
}
