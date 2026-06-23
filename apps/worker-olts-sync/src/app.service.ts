import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { Intelbras8820i } from "@syntor-isp/intelbras-8820i";
import { PrismaService } from "@syntor-isp/database";
import { Vault } from "@syntor-isp/vault";

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private readonly vault = new Vault();

  constructor(private readonly prismaService: PrismaService) {}

  @Cron(CronExpression.EVERY_30_SECONDS)
  async intelbras_88201() {
    this.logger.debug("Called intelbras_88201");

    const olts = await this.prismaService.olts.findMany({
      where: {
        brand: "intelbras",
        model: "intelbras_8820i",
      },
    });

    this.logger.log(`Processando ${olts.length} olts "intelbras_8820i"`);

    await Promise.all(
      olts.map(async (olt) => {
        this.logger.log(`Processando olt: ${olt.id}`);

        const device = new Intelbras8820i({
          host: olt.host,
          port: olt.port,
          protocol: olt.protocol,
          timeout: olt.timeout || 30_000,
          user: olt.user,
          password: this.vault.decrypt(olt.password),
        });

        try {
          await device.connect();
        } catch (err) {
          this.logger.error(`Erro ao conectar na OLT ${olt.id} (${olt.brand}): ${(err as Error)?.message}`);
          return;
        }

        const onts = await device.getOnuInventory({ gpon: "all" });

        this.logger.log(`OLT ${olt.id}: ${onts.length} ONTs encontradas`);

        const existingOnts = await this.prismaService.onts.findMany({
          where: { olt_id: olt.id },
          select: {
            id: true,
            serial_number: true,
            pon: true,
            slot: true,
          },
        });

        const existingMap = new Map(existingOnts.map((o) => [`${o.serial_number}:${o.pon}:${o.slot}`, o.id]));

        const toCreate = onts.filter((ont) => !existingMap.has(`${ont.serialNumber}:${ont.gpon}:${ont.onu}`));
        const toUpdate = onts
          .map((ont) => ({
            ont,
            id: existingMap.get(`${ont.serialNumber}:${ont.gpon}:${ont.onu}`),
          }))
          .filter(
            (
              entry,
            ): entry is {
              ont: (typeof onts)[number];
              id: number;
            } => entry.id !== undefined,
          );

        if (toCreate.length > 0) {
          await this.prismaService.onts.createMany({
            data: toCreate.map((ont) => ({
              olt_id: olt.id,
              vendor: ont.vendorId,
              model: ont.modelId,
              serial_number: ont.serialNumber,
              mac_address: ont.serialNumber,
              pon: String(ont.gpon),
              slot: String(ont.onu),
              ont_version: ont.ontVersion,
              software_version: ont.softwareVersion,
            })),
            skipDuplicates: true,
          });

          this.logger.log(`OLT ${olt.id}: ${toCreate.length} ONTs criadas`);
        }

        if (toUpdate.length > 0) {
          await Promise.all(
            toUpdate.map(({ id, ont }) =>
              this.prismaService.onts.update({
                where: { id },
                data: {
                  vendor: ont.vendorId,
                  model: ont.modelId,
                  ont_version: ont.ontVersion,
                  software_version: ont.softwareVersion,
                  updated_at: new Date(),
                },
              }),
            ),
          );

          this.logger.log(`OLT ${olt.id}: ${toUpdate.length} ONTs atualizadas`);
        }
      }),
    );
  }
}
