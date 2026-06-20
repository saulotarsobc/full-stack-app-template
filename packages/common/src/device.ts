import { z } from "zod";

export const OltProtocolSchema = z.enum(["ssh", "telnet"]);
export type OltProtocol = z.infer<typeof OltProtocolSchema>;

// Perfil do device embutido no envelope pela API (worker fica stateless e
// seleciona o driver pela própria mensagem). A senha viaja criptografada
// (AES-256-GCM via @syntor-isp/vault) — o worker decripta antes de conectar.
export const DeviceProfileSchema = z.object({
  olt_id: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  host: z.string().min(1),
  port: z.number().int().positive(),
  protocol: OltProtocolSchema,
  user: z.string().min(1),
  password: z.string().min(1),
  timeout: z.number().int().positive().optional(),
});
export type DeviceProfile = z.infer<typeof DeviceProfileSchema>;

export function driverKey(brand: string, model: string): string {
  return `${brand.trim().toLowerCase()}:${model.trim().toLowerCase()}`;
}
