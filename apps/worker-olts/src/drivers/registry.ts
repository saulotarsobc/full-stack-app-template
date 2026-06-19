import type { DeviceProfile } from "@syntor-isp/common";
import { DriverRegistry, type OltConnection } from "@syntor-isp/olt-driver-core";
import { MockOltDriver } from "./mock-driver.js";

// Registry global de drivers. Adicionar uma marca/modelo é registrar uma fábrica.
// Quando o driver real estiver pronto, troque a fábrica de intelbras:8820i por
// uma que instancie o adapter do Intelbras8820i — sem mexer no ProvisionService.
export const driverRegistry = new DriverRegistry();
driverRegistry.register("intelbras", "8820i", (conn) => new MockOltDriver(conn));

/**
 * SEAM de credenciais: materializa o DeviceProfile (que traz apenas `credentialRef`)
 * numa conexão com usuário/senha. Hoje placeholder — substituir por consulta a um
 * vault/serviço de segredos usando `device.credentialRef`.
 */
export async function resolveConnection(device: DeviceProfile): Promise<OltConnection> {
  return {
    host: device.host,
    port: device.port,
    protocol: device.protocol,
    user: "admin", // TODO: resolver via device.credentialRef (vault)
    password: "admin", // TODO: idem
    timeout: device.timeout,
  };
}
