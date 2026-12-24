import { Injectable } from "@nestjs/common";
import { AppHealthResponseDto } from "./dtos/app-health.response.dto";

@Injectable()
export class AppService {
  health(): AppHealthResponseDto {
    return { status: "ok" };
  }
}
