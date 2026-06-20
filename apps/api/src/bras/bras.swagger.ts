import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { BrasDisconnectResponseDto } from "./dtos/bras-disconnect-response.dto";

export class BrasSwagger {
  static readonly tag = "Bras";

  static disconnect() {
    return applyDecorators(
      ApiOperation({
        summary: "Desconectar cliente do BRAS",
        description: "Enfileira uma tarefa de desconexão e retorna o task_id.",
      }),
      ApiResponse({
        status: 201,
        description: "Tarefa de desconexão enfileirada",
        type: BrasDisconnectResponseDto,
      }),
    );
  }
}
