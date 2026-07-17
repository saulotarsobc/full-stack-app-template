import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { PERMISSIONS_CACHE_TTL_SECONDS, redisKeys } from "./auth.constants";

/**
 * Source of truth for RBAC is the database (a user's group -> group permissions).
 * Redis only caches the resolved permission set and stores refresh sessions.
 * Every command is wrapped so a Redis outage degrades to a direct DB read
 * instead of failing the request.
 */
@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /** Resolve the permission keys granted to a user, via Redis cache with DB fallback. */
  async getUserPermissions(userId: number): Promise<string[]> {
    const cacheKey = redisKeys.userPermissions(userId);

    try {
      const cached = await this.redis.getJson<string[]>(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (err) {
      this.logger.warn(`Permission cache read failed for user ${userId}: ${(err as Error).message}`);
    }

    const permissions = await this.loadPermissionsFromDb(userId);

    try {
      await this.redis.setJson(cacheKey, permissions, PERMISSIONS_CACHE_TTL_SECONDS);
    } catch (err) {
      this.logger.warn(`Permission cache write failed for user ${userId}: ${(err as Error).message}`);
    }

    return permissions;
  }

  private async loadPermissionsFromDb(userId: number): Promise<string[]> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      include: { groups: { include: { groups_permissions: true } } },
    });

    return user?.groups?.groups_permissions.map((p) => p.permission_key) ?? [];
  }

  /** Invalidate a single user's cached permissions (e.g. after a group reassignment). */
  async invalidateUser(userId: number): Promise<void> {
    try {
      await this.redis.del(redisKeys.userPermissions(userId));
    } catch (err) {
      this.logger.warn(`Failed to invalidate user ${userId}: ${(err as Error).message}`);
    }
  }

  /** Invalidate every member of a group (e.g. after the group's permissions change). */
  async invalidateGroup(groupId: number): Promise<void> {
    const members = await this.prisma.users.findMany({
      where: { group_id: groupId },
      select: { id: true },
    });
    if (members.length === 0) {
      return;
    }
    try {
      await this.redis.del(...members.map((m) => redisKeys.userPermissions(m.id)));
    } catch (err) {
      this.logger.warn(`Failed to invalidate group ${groupId}: ${(err as Error).message}`);
    }
  }

  // --- Refresh sessions -------------------------------------------------

  async createSession(userId: number, jti: string, ttlSeconds: number): Promise<void> {
    await this.redis.set(redisKeys.session(userId, jti), "1", ttlSeconds);
  }

  async hasSession(userId: number, jti: string): Promise<boolean> {
    return this.redis.exists(redisKeys.session(userId, jti));
  }

  async revokeSession(userId: number, jti: string): Promise<void> {
    await this.redis.del(redisKeys.session(userId, jti));
  }

  async revokeAllSessions(userId: number): Promise<void> {
    await this.redis.delByPattern(redisKeys.sessionPattern(userId));
  }
}
