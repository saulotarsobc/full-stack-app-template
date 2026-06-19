import { Injectable, Logger } from "@nestjs/common";
import { DeviceProfile } from "@syntor-isp/common";

/**
 * SEAM de resolução do perfil de conexão do device.
 *
 * Decisão de arquitetura: a API embute o perfil no envelope (worker fica
 * stateless e seleciona o driver pela mensagem). Senhas NUNCA trafegam — apenas
 * `credentialRef`, resolvido no momento da conexão pelo worker.
 *
 * Hoje retorna um perfil ESTÁTICO (placeholder): não existe tabela de inventário
 * no sistema. Substituir esta implementação por consulta a um inventário/vault
 * real quando existir — o contrato (DeviceProfile) já está pronto e não muda.
 */
@Injectable()
export class DeviceProfileService {
  private readonly logger = new Logger(DeviceProfileService.name);

  async resolve(oltId: string): Promise<DeviceProfile> {
    this.logger.warn(`Perfil estático (placeholder) para OLT ${oltId} — substituir por inventário real`);

    return {
      olt_id: oltId,
      brand: "intelbras",
      model: "8820i",
      host: "127.0.0.1",
      port: 22,
      protocol: "ssh",
      credentialRef: `olt:${oltId}`,
    };
  }
}
