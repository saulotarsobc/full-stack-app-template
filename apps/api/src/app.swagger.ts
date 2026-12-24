import { applyDecorators } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { AppHealthResponseDto } from "./dtos/app-health.response.dto";

export class AppSwagger {
  static readonly tag = "App";

  static health() {
    return applyDecorators(
      ApiOperation({
        summary: "Verificar disponibilidade da API",
        description: "Confirma que o servidor responde a requisições HTTP, sem consultar serviços externos.",
      }),
      ApiOkResponse({ description: "API disponível.", type: AppHealthResponseDto }),
    );
  }
}
