import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(configService: ConfigService) {
    super({
      adapter: new PrismaMariaDb({
        host: configService.getOrThrow("DB_HOST"),
        port: Number(configService.getOrThrow("DB_PORT")),
        user: configService.getOrThrow("DB_USER"),
        password: configService.getOrThrow("DB_PASSWORD"),
        database: configService.getOrThrow("DB_DATABASE"),
      }),
      // log: ["query", "error", "warn", "info"],
      log: ["error", "warn", "info"],
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
