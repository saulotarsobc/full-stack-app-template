import { Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { AppHealthResponseDto } from './dtos/app-health-response.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  health(): AppHealthResponseDto {
    return this.appService.health();
  }

  @Post('test')
  async test() {
    return this.appService.test();
  }
}
