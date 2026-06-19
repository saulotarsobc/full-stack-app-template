import { Body, Controller, Post } from '@nestjs/common';
import { OltsDeprovisionReponseDto } from './dtos/olts-deprovision-response.dto';
import { OltsDeprovisionDto } from './dtos/olts-deprovision.dto';
import { OltsProvisionReponseDto } from './dtos/olts-provision-response.dto';
import { OltsProvisionDto } from './dtos/olts-provision.dto';
import { OltsRebootResponseDto } from './dtos/olts-reboot-reponse.dto';
import { OltsRebootDto } from './dtos/olts-reboot.dto';
import { OltsService } from './olts.service';

@Controller('olts')
export class OltsController {
  constructor(private readonly oltsService: OltsService) {}

  @Post('provision')
  async provision(
    @Body() data: OltsProvisionDto,
  ): Promise<OltsProvisionReponseDto> {
    return this.oltsService.provision(data);
  }

  @Post('deprovision')
  async deprovision(
    @Body() data: OltsDeprovisionDto,
  ): Promise<OltsDeprovisionReponseDto> {
    return this.oltsService.deprovision(data);
  }

  @Post('reboot')
  async reboot(@Body() data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    return this.oltsService.reboot(data);
  }
}
