import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { ALL_PERMISSION_KEYS } from "../shared/enums/permission-key.enum";
import { PrismaService } from "../prisma/prisma.service";
import { RbacService } from "./rbac.service";

export const ROOT_GROUP_NAME = "root";

/**
 * Idempotently ensures a `root` group holding every permission and a `root@mail.com`
 * user exist. Runs on every API boot. Skipped during OpenAPI generation, which boots
 * the AppModule without a live DB/Redis.
 */
@Injectable()
export class RootSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(RootSeederService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly rbacService: RbacService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.OPENAPI_GEN === "true") {
      return;
    }

    try {
      await this.seed();
    } catch (err) {
      // Never let seeding crash the app; log loudly so it's noticed.
      this.logger.error(`Root seeding failed: ${(err as Error).message}`);
    }
  }

  private async seed(): Promise<void> {
    const rootEmail = this.configService.getOrThrow<string>("ROOT_EMAIL");
    const rootPassword = this.configService.getOrThrow<string>("ROOT_PASSWORD");

    const group = await this.prisma.groups.upsert({
      where: { name: ROOT_GROUP_NAME },
      update: { is_system: true },
      create: {
        name: ROOT_GROUP_NAME,
        description: "Grupo root do sistema (todas as permissões)",
        is_system: true,
      },
    });

    // Ensure the root group holds every permission key (grows automatically with the enum).
    const existing = await this.prisma.groups_permissions.findMany({
      where: { group_id: group.id },
      select: { permission_key: true },
    });
    const existingKeys = new Set(existing.map((p) => p.permission_key));
    const missing = ALL_PERMISSION_KEYS.filter((key) => !existingKeys.has(key));
    if (missing.length > 0) {
      await this.prisma.groups_permissions.createMany({
        data: missing.map((key) => ({ group_id: group.id, permission_key: key })),
        skipDuplicates: true,
      });
    }

    // Re-hash on every boot so a changed ROOT_PASSWORD takes effect.
    const passwordHash = await argon2.hash(rootPassword);
    const rootUser = await this.prisma.users.upsert({
      where: { email: rootEmail },
      update: { password: passwordHash, group_id: group.id },
      create: {
        name: "Root",
        email: rootEmail,
        password: passwordHash,
        group_id: group.id,
      },
    });

    await this.rbacService.invalidateUser(rootUser.id);

    this.logger.log(`Root user (${rootEmail}) and root group seeded with all permissions`);
  }
}
