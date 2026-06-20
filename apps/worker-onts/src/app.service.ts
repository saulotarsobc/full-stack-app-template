import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { Intelbras8820i } from "@syntor-isp/intelbras-8820i";
import { Vault } from "@syntor-isp/vault";
import { PrismaService } from "./prisma/prisma.service";

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private readonly vault = new Vault();

  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Para intelbras 8820i
   */
  @Cron(CronExpression.EVERY_10_SECONDS)
  async intelbras_88201() {
    this.logger.debug("Called intelbras_88201");

    const olts = await this.prismaService.olts.findMany({
      where: {
        brand: "intelbras",
        model: "intelbras_8820i",
      },
    });

    olts.map((olt) => {
      const OLT = new Intelbras8820i({
        host: olt.host,
        port: olt.port,
        protocol: olt.protocol,
        timeout: olt.timeout || 30_000,
        user: olt.user,
        password: this.vault.decrypt(olt.password),
      });

      console.log({ OLT });
    });
  }
}
