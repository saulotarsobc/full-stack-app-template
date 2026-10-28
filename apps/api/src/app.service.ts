import { Injectable, Logger } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";

export class AppStatusResponseDto {
  @ApiProperty({
    description: "Status da aplicação",
    type: String,
    isArray: false,
    example: "ok",
    nullable: false,
  })
  status!: string;
}

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor() {}

  status(): AppStatusResponseDto {
    this.logger.log("Verificando status da aplicação...");

    return {
      status: "ok",
    };
  }
}
