import { z } from "zod";

// Protocolo de conexão com a OLT.
export const OltProtocolSchema = z.enum(["ssh", "telnet"]);
export type OltProtocol = z.infer<typeof OltProtocolSchema>;

// Perfil do device embutido no envelope pela API (decisão de arquitetura:
// worker fica stateless e seleciona o driver pela própria mensagem).
// Senhas NUNCA trafegam — apenas `credentialRef`, resolvido no momento da
// conexão (hoje placeholder; futuramente um vault/serviço de segredos).
export const DeviceProfileSchema = z.object({
  olt_id: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  host: z.string().min(1),
  port: z.number().int().positive(),
  protocol: OltProtocolSchema,
  credentialRef: z.string().min(1),
  timeout: z.number().int().positive().optional(),
});
export type DeviceProfile = z.infer<typeof DeviceProfileSchema>;

// Chave usada pelo registry de drivers no worker: `${brand}:${model}`.
export function driverKey(brand: string, model: string): string {
  return `${brand.trim().toLowerCase()}:${model.trim().toLowerCase()}`;
}
