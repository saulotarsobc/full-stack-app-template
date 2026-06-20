import type { DeviceProfile } from "@syntor-isp/common";
import { DriverRegistry, type OltConnection } from "@syntor-isp/olt-driver-core";
import { Vault } from "@syntor-isp/vault";
import { MockOltDriver } from "./mock-driver.js";

export const driverRegistry = new DriverRegistry();
driverRegistry.register("intelbras", "8820i", (conn) => new MockOltDriver(conn));

const vault = new Vault();

export async function resolveConnection(device: DeviceProfile): Promise<OltConnection> {
  return {
    host: device.host,
    port: device.port,
    protocol: device.protocol,
    user: device.user,
    password: vault.decrypt(device.password),
    timeout: device.timeout,
  };
}
