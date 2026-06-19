import { Injectable } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";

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
  status(): AppStatusResponseDto {
    return {
      status: "ok",
    };
  }
}
