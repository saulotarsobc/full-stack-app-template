import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AppService } from "./app.service";
import { AppSwagger } from "./app.swagger";
import { AppHealthResponseDto } from "./dtos/app-health.response.dto";

@ApiTags(AppSwagger.tag)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @AppSwagger.health()
  @Get("health")
  health(): AppHealthResponseDto {
    return this.appService.health();
  }
}
