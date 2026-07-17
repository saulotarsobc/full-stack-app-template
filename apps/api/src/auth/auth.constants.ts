export const PERMISSIONS_METADATA_KEY = "rbac:permissions";

/** How long a user's resolved permission set is cached in Redis. */
export const PERMISSIONS_CACHE_TTL_SECONDS = 300;

export const TOKEN_TYPE = {
  ACCESS: "access",
  REFRESH: "refresh",
} as const;

export type TokenType = (typeof TOKEN_TYPE)[keyof typeof TOKEN_TYPE];

export const redisKeys = {
  userPermissions: (userId: number) => `rbac:perms:user:${userId}`,
  session: (userId: number, jti: string) => `rbac:session:${userId}:${jti}`,
  sessionPattern: (userId: number) => `rbac:session:${userId}:*`,
};

export interface AccessTokenPayload {
  sub: number;
  email: string;
  type: typeof TOKEN_TYPE.ACCESS;
}

export interface RefreshTokenPayload {
  sub: number;
  email: string;
  jti: string;
  type: typeof TOKEN_TYPE.REFRESH;
}

/** Shape attached to `request.user` after {@link JwtAuthGuard}. */
export interface AuthenticatedUser {
  id: number;
  email: string;
}

/** Parse a JWT-style duration ("15m", "7d", "3600", "1h", "30s") into seconds. */
export function parseDurationToSeconds(value: string): number {
  const match = /^(\d+)\s*(s|m|h|d)?$/.exec(value.trim());
  if (!match) {
    throw new Error(`Invalid duration format: "${value}"`);
  }
  const amount = Number(match[1]);
  const unit = match[2] ?? "s";
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return amount * multipliers[unit];
}
