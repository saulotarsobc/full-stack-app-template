import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AppService, AppStatusResponseDto } from "./app.service";
import { AppSwagger } from "./app.swagger";

@ApiTags(AppSwagger.tag)
@Controller("app")
export class AppController {
  constructor(private readonly appService: AppService) {}

  @AppSwagger.status()
  @Get("status")
  status(): AppStatusResponseDto {
    return this.appService.status();
  }
}
