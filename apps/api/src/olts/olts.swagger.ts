import { applyDecorators } from "@nestjs/common";
import { ApiNoContentResponse, ApiNotFoundResponse, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { OltResponseDto } from "./dtos/olt-response.dto";
import { OltStatusResponseDto } from "./dtos/olt-status-response.dto";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";

export class OltsSwagger {
  static readonly tag = "Olts";

  private static idParam() {
    return ApiParam({
      name: "id",
      description: "Identificador único da OLT",
      example: 1,
      type: Number,
    });
  }

  static create() {
    return applyDecorators(
      ApiOperation({
        summary: "Cadastrar OLT",
        description: "Cria uma OLT no inventário e retorna o registro com seu id gerado.",
      }),
      ApiResponse({ status: 201, description: "OLT criada", type: OltResponseDto }),
    );
  }

  static findAll() {
    return applyDecorators(
      ApiOperation({
        summary: "Listar OLTs",
        description: "Retorna todas as OLTs cadastradas no inventário.",
      }),
      ApiResponse({ status: 200, description: "Lista de OLTs", type: OltResponseDto, isArray: true }),
    );
  }

  static findOne() {
    return applyDecorators(
      ApiOperation({
        summary: "Detalhar OLT",
        description: "Retorna uma OLT pelo seu id.",
      }),
      OltsSwagger.idParam(),
      ApiResponse({ status: 200, description: "OLT encontrada", type: OltResponseDto }),
      ApiNotFoundResponse({ description: "OLT não encontrada" }),
    );
  }

  static update() {
    return applyDecorators(
      ApiOperation({
        summary: "Atualizar OLT",
        description: "Atualiza parcialmente os dados de uma OLT pelo seu id.",
      }),
      OltsSwagger.idParam(),
      ApiResponse({ status: 200, description: "OLT atualizada", type: OltResponseDto }),
      ApiNotFoundResponse({ description: "OLT não encontrada" }),
    );
  }

  static remove() {
    return applyDecorators(
      ApiOperation({
        summary: "Remover OLT",
        description: "Remove uma OLT do inventário pelo seu id.",
      }),
      OltsSwagger.idParam(),
      ApiNoContentResponse({ description: "OLT removida" }),
      ApiNotFoundResponse({ description: "OLT não encontrada" }),
    );
  }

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

  static status() {
    return applyDecorators(
      ApiOperation({
        summary: "Status da OLT",
        description: "Conecta à OLT e retorna uptime, sensores de temperatura e estado dos coolers.",
      }),
      OltsSwagger.idParam(),
      ApiResponse({ status: 200, description: "Status coletado com sucesso", type: OltStatusResponseDto }),
      ApiNotFoundResponse({ description: "OLT não encontrada" }),
    );
  }
}
