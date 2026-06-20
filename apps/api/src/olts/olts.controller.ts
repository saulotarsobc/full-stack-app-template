import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsDeprovisionDto } from "./dtos/olts-deprovision.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsProvisionDto } from "./dtos/olts-provision.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";
import { OltsRebootDto } from "./dtos/olts-reboot.dto";
import { OltsService } from "./olts.service";
import { OltsSwagger } from "./olts.swagger";

@ApiTags(OltsSwagger.tag)
@Controller("olts")
export class OltsController {
  constructor(private readonly oltsService: OltsService) {}

  @OltsSwagger.provision()
  @Post("provision")
  async provision(@Body() data: OltsProvisionDto): Promise<OltsProvisionReponseDto> {
    return this.oltsService.provision(data);
  }

  @OltsSwagger.deprovision()
  @Post("deprovision")
  async deprovision(@Body() data: OltsDeprovisionDto): Promise<OltsDeprovisionReponseDto> {
    return this.oltsService.deprovision(data);
  }

  @OltsSwagger.reboot()
  @Post("reboot")
  async reboot(@Body() data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    return this.oltsService.reboot(data);
  }
}
