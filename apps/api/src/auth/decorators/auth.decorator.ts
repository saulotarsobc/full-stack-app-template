import { applyDecorators, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { PermissionsGuard } from "../guards/permissions.guard";
import { Permissions } from "./permissions.decorator";

/**
 * Protects a route: requires a valid access token (JwtAuthGuard) and, when
 * permission keys are supplied, that the caller holds all of them (PermissionsGuard).
 * `@Auth()` with no keys means "any authenticated user".
 */
export function Auth(...permissions: PERMISSION_KEY[]) {
  return applyDecorators(
    Permissions(...permissions),
    UseGuards(JwtAuthGuard, PermissionsGuard),
    ApiBearerAuth("JWT"),
    ApiUnauthorizedResponse({ description: "Token ausente, inválido ou expirado" }),
    ...(permissions.length > 0 ? [ApiForbiddenResponse({ description: "Permissões insuficientes" })] : []),
  );
}
