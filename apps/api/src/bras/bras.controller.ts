import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { BrasService } from "./bras.service";
import { BrasSwagger } from "./bras.swagger";
import { BrasDisconnectResponseDto } from "./dtos/bras-disconnect-response.dto";
import { BrasDisconnectDto } from "./dtos/bras-disconnect.dto";

@ApiTags(BrasSwagger.tag)
@Controller("bras")
export class BrasController {
  constructor(private readonly brasService: BrasService) {}

  @BrasSwagger.disconnect()
  @Post("disconnect")
  async disconnect(@Body() data: BrasDisconnectDto): Promise<BrasDisconnectResponseDto> {
    return this.brasService.disconnect(data);
  }
}
