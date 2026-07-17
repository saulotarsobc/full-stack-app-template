import { Injectable, Logger } from "@nestjs/common";
import { ALL_PERMISSION_KEYS } from "../shared/enums/permission-key.enum";
import { PermissionsResponseDto } from "./dtos/permission.response.dto";

@Injectable()
export class PermissionsService {
  private logger = new Logger(PermissionsService.name);
  private readonly permissions = [...ALL_PERMISSION_KEYS].sort();

  findAll(): PermissionsResponseDto {
    this.logger.log("Listando chaves de permissão");
    return {
      permissions: this.permissions,
    };
  }
}
