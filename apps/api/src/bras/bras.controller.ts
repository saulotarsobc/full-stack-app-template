import { Body, Controller, Post } from '@nestjs/common';
import { BrasService } from './bras.service';
import { BrasDisconnectResponseDto } from './dtos/bras-disconnect-response.dto';
import { BrasDisconnectDto } from './dtos/bras-disconnect.dto';

@Controller('bras')
export class BrasController {
  constructor(private readonly brasService: BrasService) {}

  @Post('disconnect')
  async disconnect(
    @Body() data: BrasDisconnectDto,
  ): Promise<BrasDisconnectResponseDto> {
    return this.brasService.disconnect(data);
  }
}
