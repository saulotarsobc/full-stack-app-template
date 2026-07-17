import { applyDecorators } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { PermissionsResponseDto } from "./dtos/permission.response.dto";

export class PermissionsSwagger {
  static readonly tag = "Permissions";

  static findAll() {
    return applyDecorators(
      ApiOperation({
        summary: "Listar permissões disponíveis",
        description: "Retorna as chaves de permissão que podem ser concedidas a um grupo (requer get.groups)",
      }),
      ApiOkResponse({ description: "Permissões disponíveis", type: PermissionsResponseDto }),
    );
  }
}
