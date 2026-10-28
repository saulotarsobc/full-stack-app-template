import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService, JwtSignOptions } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { AccessTokenPayload, parseDurationToSeconds, RefreshTokenPayload, TOKEN_TYPE } from "./auth.constants";
import { AuthLoginDto } from "./dtos/auth-login.dto";
import { AuthLogoutResponseDto } from "./dtos/auth-logout.response.dto";
import { AuthMeResponseDto } from "./dtos/auth-me.response.dto";
import { AuthRefreshDto } from "./dtos/auth-refresh.dto";
import { AuthLoginResponseDto } from "./dtos/auth-login.response.dto";
import { AuthRefreshResponseDto } from "./dtos/auth-refresh.response.dto";
import { RbacService } from "./rbac.service";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly rbacService: RbacService,
  ) {}

  async login(data: AuthLoginDto): Promise<AuthLoginResponseDto> {
    const user = await this.prisma.users.findUnique({ where: { email: data.email } });

    const passwordMatches = user ? await this.verifyPassword(user.password, data.password) : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const tokens = await this.issueTokens(user.id, user.email);
    // Warm the permission cache so the first authorized request is a cache hit.
    await this.rbacService.getUserPermissions(user.id);
    return tokens;
  }

  async refresh(data: AuthRefreshDto): Promise<AuthRefreshResponseDto> {
    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(data.refreshToken, {
        secret: this.configService.getOrThrow<string>("JWT_REFRESH_SECRET"),
      });
    } catch {
      throw new UnauthorizedException("Refresh token inválido ou expirado");
    }

    if (payload.type !== TOKEN_TYPE.REFRESH) {
      throw new UnauthorizedException("Tipo de token inválido");
    }

    const active = await this.rbacService.hasSession(payload.sub, payload.jti);
    if (!active) {
      throw new UnauthorizedException("Sessão expirada ou revogada");
    }

    // Rotation: the presented refresh token can only be used once.
    await this.rbacService.revokeSession(payload.sub, payload.jti);
    return this.issueTokens(payload.sub, payload.email);
  }

  async logout(userId: number): Promise<AuthLogoutResponseDto> {
    await this.rbacService.revokeAllSessions(userId);
    return { success: true };
  }

  async me(userId: number): Promise<AuthMeResponseDto> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      include: { groups: true },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    const permissions = await this.rbacService.getUserPermissions(userId);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      group: user.groups ? { id: user.groups.id, name: user.groups.name } : null,
      permissions,
    };
  }

  private async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch (err) {
      this.logger.warn(`Password verification failed: ${(err as Error).message}`);
      return false;
    }
  }

  private async issueTokens(
    userId: number,
    email: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
    const accessSecret = this.configService.getOrThrow<string>("JWT_ACCESS_SECRET");
    const refreshSecret = this.configService.getOrThrow<string>("JWT_REFRESH_SECRET");
    const accessExpiresIn = this.configService.getOrThrow<string>("JWT_ACCESS_EXPIRES_IN");
    const refreshExpiresIn = this.configService.getOrThrow<string>("JWT_REFRESH_EXPIRES_IN");

    const jti = randomUUID();

    const accessPayload: AccessTokenPayload = { sub: userId, email, type: TOKEN_TYPE.ACCESS };
    const refreshPayload: RefreshTokenPayload = { sub: userId, email, jti, type: TOKEN_TYPE.REFRESH };

    const accessOptions: JwtSignOptions = {
      secret: accessSecret,
      expiresIn: accessExpiresIn as JwtSignOptions["expiresIn"],
    };
    const refreshOptions: JwtSignOptions = {
      secret: refreshSecret,
      expiresIn: refreshExpiresIn as JwtSignOptions["expiresIn"],
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, accessOptions),
      this.jwtService.signAsync(refreshPayload, refreshOptions),
    ]);

    await this.rbacService.createSession(userId, jti, parseDurationToSeconds(refreshExpiresIn));

    return {
      accessToken,
      refreshToken,
      expiresIn: parseDurationToSeconds(accessExpiresIn),
    };
  }
}
