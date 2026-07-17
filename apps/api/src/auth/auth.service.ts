import { Injectable, Logger } from "@nestjs/common";
import { AuthLoginDto } from "./dtos/auth-login.dto";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor() {}

  login(data: AuthLoginDto) {
    this.logger.log(`Tentando logar com: ${data.email}`);
  }
}
