import { createDatabaseAdapter, PrismaClient } from "@fullstack-app/database";
import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(configService: ConfigService) {
    super({
      adapter: createDatabaseAdapter(configService.getOrThrow<string>("DATABASE_URL")),
      log: ["error", "warn", "info"],
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
