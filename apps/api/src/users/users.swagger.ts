import { applyDecorators } from "@nestjs/common";
import { ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { UserResponseDto } from "./dtos/user.response.dto";

export class UsersSwagger {
  static readonly tag = "Users";

  static create() {
    return applyDecorators(
      ApiOperation({ summary: "Criar usuário", description: "Cria um usuário (requer permissão post.users)" }),
      ApiCreatedResponse({ description: "Usuário criado", type: UserResponseDto }),
    );
  }

  static findAll() {
    return applyDecorators(
      ApiOperation({ summary: "Listar usuários", description: "Lista todos os usuários (requer get.users)" }),
      ApiOkResponse({ description: "Lista de usuários", type: UserResponseDto, isArray: true }),
    );
  }

  static findOne() {
    return applyDecorators(
      ApiOperation({ summary: "Buscar usuário", description: "Busca um usuário por id (requer get.users)" }),
      ApiOkResponse({ description: "Usuário encontrado", type: UserResponseDto }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }

  static update() {
    return applyDecorators(
      ApiOperation({ summary: "Atualizar usuário", description: "Atualiza um usuário (requer update.users)" }),
      ApiOkResponse({ description: "Usuário atualizado", type: UserResponseDto }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }

  static remove() {
    return applyDecorators(
      ApiOperation({ summary: "Remover usuário", description: "Remove um usuário (requer delete.users)" }),
      ApiOkResponse({ description: "Usuário removido", type: UserResponseDto }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }
}
