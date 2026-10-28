import { applyDecorators } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
} from "@nestjs/swagger";
import { UserCreateResponseDto } from "./dtos/user-create.response.dto";
import { UserFindResponseDto } from "./dtos/user-find.response.dto";
import { UserListResponseDto } from "./dtos/user-list.response.dto";
import { UserRemoveResponseDto } from "./dtos/user-remove.response.dto";
import { UserUpdateResponseDto } from "./dtos/user-update.response.dto";

export class UsersSwagger {
  static readonly tag = "Users";

  static create() {
    return applyDecorators(
      ApiOperation({ summary: "Criar usuário", description: "Cria um usuário (requer permissão post.users)" }),
      ApiCreatedResponse({ description: "Usuário criado", type: UserCreateResponseDto }),
      ApiBadRequestResponse({ description: "Dados inválidos ou grupo não encontrado" }),
      ApiConflictResponse({ description: "E-mail já cadastrado ou reservado para o usuário root" }),
    );
  }

  static findAll() {
    return applyDecorators(
      ApiOperation({ summary: "Listar usuários", description: "Lista todos os usuários (requer get.users)" }),
      ApiOkResponse({ description: "Lista de usuários", type: UserListResponseDto, isArray: true }),
    );
  }

  static findOne() {
    return applyDecorators(
      ApiOperation({ summary: "Buscar usuário", description: "Busca um usuário por id (requer get.users)" }),
      ApiOkResponse({ description: "Usuário encontrado", type: UserFindResponseDto }),
      ApiBadRequestResponse({ description: "Identificador inválido" }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }

  static update() {
    return applyDecorators(
      ApiOperation({ summary: "Atualizar usuário", description: "Atualiza um usuário (requer update.users)" }),
      ApiOkResponse({ description: "Usuário atualizado", type: UserUpdateResponseDto }),
      ApiBadRequestResponse({ description: "Dados inválidos, identificador inválido ou grupo não encontrado" }),
      ApiConflictResponse({ description: "E-mail já cadastrado ou reservado para o usuário root" }),
      ApiForbiddenResponse({ description: "Permissões insuficientes ou tentativa de alterar o usuário root" }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }

  static remove() {
    return applyDecorators(
      ApiOperation({ summary: "Remover usuário", description: "Remove um usuário (requer delete.users)" }),
      ApiOkResponse({ description: "Usuário removido", type: UserRemoveResponseDto }),
      ApiBadRequestResponse({ description: "Identificador inválido" }),
      ApiForbiddenResponse({ description: "Permissões insuficientes ou tentativa de remover o usuário root" }),
      ApiNotFoundResponse({ description: "Usuário não encontrado" }),
    );
  }
}
