import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";

export class OltsSwagger {
  static readonly tag = "Olts";

  static provision() {
    return applyDecorators(
      ApiOperation({
        summary: "Provisionar OLT",
        description: "Enfileira uma tarefa de provisionamento e retorna o task_id.",
      }),
      ApiResponse({
        status: 201,
        description: "Tarefa de provisionamento enfileirada",
        type: OltsProvisionReponseDto,
      }),
    );
  }

  static deprovision() {
    return applyDecorators(
      ApiOperation({
        summary: "Desprovisionar OLT",
        description: "Enfileira uma tarefa de desprovisionamento e retorna o task_id.",
      }),
      ApiResponse({
        status: 201,
        description: "Tarefa de desprovisionamento enfileirada",
        type: OltsDeprovisionReponseDto,
      }),
    );
  }

  static reboot() {
    return applyDecorators(
      ApiOperation({
        summary: "Reiniciar OLT",
        description: "Enfileira uma tarefa de reboot e retorna o task_id.",
      }),
      ApiResponse({
        status: 201,
        description: "Tarefa de reboot enfileirada",
        type: OltsRebootResponseDto,
      }),
    );
  }
}
