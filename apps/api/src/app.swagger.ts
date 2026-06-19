import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { AppStatusResponseDto } from "./app.service";

export class AppSwagger {
  static readonly tag = "App";

  static status() {
    return applyDecorators(
      ApiOperation({
        summary: "App status",
        description: "Retorna o status da aplicação",
      }),
      ApiResponse({
        status: 200,
        description: "Status retornado com sucesso",
        type: AppStatusResponseDto,
      }),
    );
  }
}
