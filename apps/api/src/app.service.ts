import { Injectable, Logger } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { PrismaService } from "./prisma/prisma.service";

export class AppStatusResponseDto {
  @ApiProperty({
    description: "Status da aplicação",
    type: String,
    isArray: false,
    example: "ok",
    nullable: false,
  })
  status: string;
}

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(private readonly prismaService: PrismaService) {}

  async status() {
    this.logger.log("Verificando status da aplicação...");

    const data = await this.prismaService.users.findMany({});

    return {
      status: "ok",
      data,
    };
  }
}
