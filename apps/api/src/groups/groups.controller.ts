import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../auth/decorators/auth.decorator";
import { PERMISSION_KEY } from "../shared/enums/permission-key.enum";
import { CreateGroupDto } from "./dtos/create-group.dto";
import { GroupResponseDto } from "./dtos/group.response.dto";
import { SetGroupPermissionsDto } from "./dtos/set-group-permissions.dto";
import { UpdateGroupDto } from "./dtos/update-group.dto";
import { GroupsService } from "./groups.service";
import { GroupsSwagger } from "./groups.swagger";

@ApiTags(GroupsSwagger.tag)
@Controller("groups")
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @Auth(PERMISSION_KEY.GROUPS_POST)
  @GroupsSwagger.create()
  create(@Body() data: CreateGroupDto): Promise<GroupResponseDto> {
    return this.groupsService.create(data);
  }

  @Get()
  @Auth(PERMISSION_KEY.GROUPS_GET)
  @GroupsSwagger.findAll()
  findAll(): Promise<GroupResponseDto[]> {
    return this.groupsService.findAll();
  }

  @Get(":id")
  @Auth(PERMISSION_KEY.GROUPS_GET)
  @GroupsSwagger.findOne()
  findOne(@Param("id", ParseIntPipe) id: number): Promise<GroupResponseDto> {
    return this.groupsService.findOne(id);
  }

  @Patch(":id")
  @Auth(PERMISSION_KEY.GROUPS_UPDATE)
  @GroupsSwagger.update()
  update(@Param("id", ParseIntPipe) id: number, @Body() data: UpdateGroupDto): Promise<GroupResponseDto> {
    return this.groupsService.update(id, data);
  }

  @Put(":id/permissions")
  @Auth(PERMISSION_KEY.GROUPS_UPDATE)
  @GroupsSwagger.setPermissions()
  setPermissions(
    @Param("id", ParseIntPipe) id: number,
    @Body() data: SetGroupPermissionsDto,
  ): Promise<GroupResponseDto> {
    return this.groupsService.setPermissions(id, data);
  }

  @Delete(":id")
  @Auth(PERMISSION_KEY.GROUPS_DELETE)
  @GroupsSwagger.remove()
  remove(@Param("id", ParseIntPipe) id: number): Promise<GroupResponseDto> {
    return this.groupsService.remove(id);
  }
}
