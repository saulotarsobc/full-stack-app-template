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
  @Auth(PERMISSION_KEY.POST_GROUPS)
  @GroupsSwagger.create()
  create(@Body() dto: CreateGroupDto): Promise<GroupResponseDto> {
    return this.groupsService.create(dto);
  }

  @Get()
  @Auth(PERMISSION_KEY.GET_GROUPS)
  @GroupsSwagger.findAll()
  findAll(): Promise<GroupResponseDto[]> {
    return this.groupsService.findAll();
  }

  @Get(":id")
  @Auth(PERMISSION_KEY.GET_GROUPS)
  @GroupsSwagger.findOne()
  findOne(@Param("id", ParseIntPipe) id: number): Promise<GroupResponseDto> {
    return this.groupsService.findOne(id);
  }

  @Patch(":id")
  @Auth(PERMISSION_KEY.UPDATE_GROUPS)
  @GroupsSwagger.update()
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateGroupDto): Promise<GroupResponseDto> {
    return this.groupsService.update(id, dto);
  }

  @Put(":id/permissions")
  @Auth(PERMISSION_KEY.UPDATE_GROUPS)
  @GroupsSwagger.setPermissions()
  setPermissions(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: SetGroupPermissionsDto,
  ): Promise<GroupResponseDto> {
    return this.groupsService.setPermissions(id, dto);
  }

  @Delete(":id")
  @Auth(PERMISSION_KEY.DELETE_GROUPS)
  @GroupsSwagger.remove()
  remove(@Param("id", ParseIntPipe) id: number): Promise<GroupResponseDto> {
    return this.groupsService.remove(id);
  }
}
