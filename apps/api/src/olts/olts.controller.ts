import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateOltDto } from "./dtos/create-olt.dto";
import { OltResponseDto } from "./dtos/olt-response.dto";
import { OltStatusResponseDto } from "./dtos/olt-status-response.dto";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsDeprovisionDto } from "./dtos/olts-deprovision.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsProvisionDto } from "./dtos/olts-provision.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";
import { OltsRebootDto } from "./dtos/olts-reboot.dto";
import { UpdateOltDto } from "./dtos/update-olt.dto";
import { OltsService } from "./olts.service";
import { OltsSwagger } from "./olts.swagger";

@ApiTags(OltsSwagger.tag)
@Controller("olts")
export class OltsController {
  constructor(private readonly oltsService: OltsService) {}

  @OltsSwagger.create()
  @Post()
  create(@Body() data: CreateOltDto): Promise<OltResponseDto> {
    return this.oltsService.create(data);
  }

  @OltsSwagger.findAll()
  @Get()
  findAll(): Promise<OltResponseDto[]> {
    return this.oltsService.findAll();
  }

  @OltsSwagger.findOne()
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number): Promise<OltResponseDto> {
    return this.oltsService.findOne(id);
  }

  @OltsSwagger.update()
  @Patch(":id")
  update(@Param("id", ParseIntPipe) id: number, @Body() data: UpdateOltDto): Promise<OltResponseDto> {
    return this.oltsService.update(id, data);
  }

  @OltsSwagger.remove()
  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    return this.oltsService.remove(id);
  }

  @OltsSwagger.provision()
  @Post("provision")
  provision(@Body() data: OltsProvisionDto): Promise<OltsProvisionReponseDto> {
    return this.oltsService.provision(data);
  }

  @OltsSwagger.deprovision()
  @Post("deprovision")
  deprovision(@Body() data: OltsDeprovisionDto): Promise<OltsDeprovisionReponseDto> {
    return this.oltsService.deprovision(data);
  }

  @OltsSwagger.reboot()
  @Post("reboot")
  reboot(@Body() data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    return this.oltsService.reboot(data);
  }

  @OltsSwagger.status()
  @Get("status/:id")
  status(@Param("id", ParseIntPipe) id: number): Promise<OltStatusResponseDto> {
    return this.oltsService.status(id);
  }
}
