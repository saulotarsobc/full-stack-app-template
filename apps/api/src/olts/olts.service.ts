import { Injectable, Logger, NotFoundException, NotImplementedException } from "@nestjs/common";
import {
  DeprovisionEnvelope,
  MESSAGE_SCHEMA_VERSION,
  ProvisionEnvelope,
  RebootEnvelope,
  TaskTypes,
} from "@syntor-isp/common";
import { Intelbras8820i } from "@syntor-isp/intelbras-8820i";
import type { olts as Olt } from "@syntor-isp/database";
import { PrismaService } from "@syntor-isp/database";
import { Vault } from "@syntor-isp/vault";
import { randomUUID } from "node:crypto";
import { OltsDeprovisionDto } from "src/olts/dtos/olts-deprovision.dto";
import { OltsProvisionDto } from "src/olts/dtos/olts-provision.dto";
import { RabbitmqService } from "../rabbitmq/rabbitmq.service";
import { DeviceProfileService } from "./device-profile.service";
import { CreateOltDto } from "./dtos/create-olt.dto";
import { OltResponseDto } from "./dtos/olt-response.dto";
import { OltStatusResponseDto } from "./dtos/olt-status-response.dto";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";
import { OltsRebootDto } from "./dtos/olts-reboot.dto";
import { UpdateOltDto } from "./dtos/update-olt.dto";

@Injectable()
export class OltsService {
  private readonly logger = new Logger(OltsService.name);
  private readonly vault = new Vault();

  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmqService: RabbitmqService,
    private readonly deviceProfile: DeviceProfileService,
  ) {}

  async create(data: CreateOltDto): Promise<OltResponseDto> {
    this.logger.log(`Criando OLT ${data.name}`);

    const created = await this.prisma.olts.create({
      data: {
        name: data.name,
        brand: data.brand,
        model: data.model,
        host: data.host,
        port: data.port,
        protocol: data.protocol,
        user: data.user,
        password: this.vault.encrypt(data.password),
        timeout: data.timeout ?? null,
      },
    });

    return this.toResponse(created);
  }

  async findAll(): Promise<OltResponseDto[]> {
    const olts = await this.prisma.olts.findMany({ orderBy: { id: "asc" } });
    return olts.map((olt) => this.toResponse(olt));
  }

  async findOne(id: number): Promise<OltResponseDto> {
    const olt = await this.getOrThrow(id);
    return this.toResponse(olt);
  }

  async update(id: number, data: UpdateOltDto): Promise<OltResponseDto> {
    await this.getOrThrow(id);
    this.logger.log(`Atualizando OLT ${id}`);

    const updated = await this.prisma.olts.update({
      where: { id },
      data: {
        name: data.name,
        brand: data.brand,
        model: data.model,
        host: data.host,
        port: data.port,
        protocol: data.protocol,
        user: data.user,
        password: data.password ? this.vault.encrypt(data.password) : undefined,
        timeout: data.timeout,
      },
    });

    return this.toResponse(updated);
  }

  async remove(id: number): Promise<void> {
    await this.getOrThrow(id);
    this.logger.log(`Removendo OLT ${id}`);
    await this.prisma.olts.delete({ where: { id } });
  }

  private async getOrThrow(id: number): Promise<Olt> {
    const olt = await this.prisma.olts.findUnique({ where: { id } });
    if (!olt) {
      throw new NotFoundException(`OLT ${id} não encontrada`);
    }
    return olt;
  }

  private toResponse(olt: Olt): OltResponseDto {
    return {
      id: olt.id,
      name: olt.name,
      brand: olt.brand,
      model: olt.model,
      host: olt.host,
      port: olt.port,
      protocol: olt.protocol,
      user: olt.user,
      timeout: olt.timeout,
      created_at: olt.created_at,
      updated_at: olt.updated_at,
    };
  }

  async provision(data: OltsProvisionDto): Promise<OltsProvisionReponseDto> {
    this.logger.log(`Iniciando provisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const olt = await this.getOrThrow(data.olt_id);
    const device = this.deviceProfile.build(olt);

    const envelope: ProvisionEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Provision,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: {
        ont_id: data.ont_id,
      },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }

  async deprovision(data: OltsDeprovisionDto): Promise<OltsDeprovisionReponseDto> {
    this.logger.log(`Iniciando desprovisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const olt = await this.getOrThrow(data.olt_id);
    const device = this.deviceProfile.build(olt);

    const envelope: DeprovisionEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Deprovision,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: {
        ont_id: data.ont_id,
      },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }

  async reboot(data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    this.logger.log(`Iniciando reboot. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const olt = await this.getOrThrow(data.olt_id);
    const device = this.deviceProfile.build(olt);

    const envelope: RebootEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Reboot,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: {
        ont_id: data.ont_id,
      },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }

  async status(id: number): Promise<OltStatusResponseDto> {
    const olt = await this.getOrThrow(id);

    if (olt.brand === "intelbras" && olt.model === "intelbras_8820i") {
      return this.intelbras8820iStatus(olt);
    }

    throw new NotImplementedException(`Status não implementado para ${olt.brand}/${olt.model}`);
  }

  private async intelbras8820iStatus(olt: Olt): Promise<OltStatusResponseDto> {
    const driver = new Intelbras8820i({
      host: olt.host,
      port: olt.port,
      user: olt.user,
      password: this.vault.decrypt(olt.password),
      protocol: olt.protocol,
      timeout: olt.timeout ?? undefined,
    });

    await driver.connect();
    try {
      return await driver.getShelfMonitor();
    } finally {
      await driver.disconnect();
    }
  }
}
