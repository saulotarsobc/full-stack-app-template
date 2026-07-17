import { applyDecorators } from "@nestjs/common";
import { ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { GroupResponseDto } from "./dtos/group.response.dto";

export class GroupsSwagger {
  static readonly tag = "Groups";

  static create() {
    return applyDecorators(
      ApiOperation({ summary: "Criar grupo", description: "Cria um grupo (requer post.groups)" }),
      ApiCreatedResponse({ description: "Grupo criado", type: GroupResponseDto }),
    );
  }

  static findAll() {
    return applyDecorators(
      ApiOperation({ summary: "Listar grupos", description: "Lista os grupos e suas permissões (requer get.groups)" }),
      ApiOkResponse({ description: "Lista de grupos", type: GroupResponseDto, isArray: true }),
    );
  }

  static findOne() {
    return applyDecorators(
      ApiOperation({ summary: "Buscar grupo", description: "Busca um grupo por id (requer get.groups)" }),
      ApiOkResponse({ description: "Grupo encontrado", type: GroupResponseDto }),
      ApiNotFoundResponse({ description: "Grupo não encontrado" }),
    );
  }

  static update() {
    return applyDecorators(
      ApiOperation({
        summary: "Atualizar grupo",
        description: "Atualiza nome/descrição do grupo (requer update.groups)",
      }),
      ApiOkResponse({ description: "Grupo atualizado", type: GroupResponseDto }),
      ApiNotFoundResponse({ description: "Grupo não encontrado" }),
    );
  }

  static setPermissions() {
    return applyDecorators(
      ApiOperation({
        summary: "Definir permissões do grupo",
        description: "Substitui o conjunto de permissões do grupo (requer update.groups)",
      }),
      ApiOkResponse({ description: "Permissões atualizadas", type: GroupResponseDto }),
      ApiNotFoundResponse({ description: "Grupo não encontrado" }),
    );
  }

  static remove() {
    return applyDecorators(
      ApiOperation({ summary: "Remover grupo", description: "Remove um grupo (requer delete.groups)" }),
      ApiOkResponse({ description: "Grupo removido", type: GroupResponseDto }),
      ApiNotFoundResponse({ description: "Grupo não encontrado" }),
    );
  }
}
