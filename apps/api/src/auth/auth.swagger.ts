import { applyDecorators } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { AuthLogoutResponseDto } from "./dtos/auth-logout.response.dto";
import { AuthMeResponseDto } from "./dtos/auth-me.response.dto";
import { AuthLoginResponseDto } from "./dtos/auth-login.response.dto";
import { AuthRefreshResponseDto } from "./dtos/auth-refresh.response.dto";

export class AuthSwagger {
  static readonly tag = "Auth";

  static login() {
    return applyDecorators(
      ApiOperation({ summary: "Login", description: "Autentica o usuário e retorna access + refresh tokens" }),
      ApiOkResponse({ description: "Tokens emitidos com sucesso", type: AuthLoginResponseDto }),
      ApiUnauthorizedResponse({ description: "Credenciais inválidas" }),
    );
  }

  static refresh() {
    return applyDecorators(
      ApiOperation({ summary: "Refresh", description: "Rotaciona o refresh token e emite novos tokens" }),
      ApiOkResponse({ description: "Tokens renovados com sucesso", type: AuthRefreshResponseDto }),
      ApiUnauthorizedResponse({ description: "Refresh token inválido, expirado ou revogado" }),
    );
  }

  static logout() {
    return applyDecorators(
      ApiOperation({ summary: "Logout", description: "Revoga todas as sessões (refresh tokens) do usuário" }),
      ApiOkResponse({ description: "Sessões revogadas", type: AuthLogoutResponseDto }),
    );
  }

  static me() {
    return applyDecorators(
      ApiOperation({ summary: "Perfil atual", description: "Retorna o usuário autenticado com grupo e permissões" }),
      ApiOkResponse({ description: "Perfil retornado com sucesso", type: AuthMeResponseDto }),
    );
  }
}
