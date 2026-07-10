import { PrismaClient } from "@fullstack-app/database";
import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(configService: ConfigService) {
    super({
      adapter: new PrismaMariaDb(configService.getOrThrow("DATABASE_URL")),
      // log: ["query", "error", "warn", "info"],
      log: ["error", "warn", "info"],
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
