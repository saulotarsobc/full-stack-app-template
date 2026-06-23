import { Injectable } from "@nestjs/common";
import { DeviceProfile } from "@syntor-isp/common";
import type { olts as Olt } from "@syntor-isp/database";

@Injectable()
export class DeviceProfileService {
  build(olt: Olt): DeviceProfile {
    return {
      olt_id: String(olt.id),
      brand: olt.brand,
      model: olt.model.replace("_", ":"),
      host: olt.host,
      port: olt.port,
      protocol: olt.protocol,
      user: olt.user,
      password: olt.password,
      timeout: olt.timeout ?? undefined,
    };
  }
}
