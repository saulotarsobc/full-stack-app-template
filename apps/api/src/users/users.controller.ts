import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../auth/decorators/auth.decorator";
import { PERMISSION_KEY } from "../shared/enums/permission-key.enum";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { UserCreateResponseDto } from "./dtos/user-create.response.dto";
import { UserFindResponseDto } from "./dtos/user-find.response.dto";
import { UserListResponseDto } from "./dtos/user-list.response.dto";
import { UserRemoveResponseDto } from "./dtos/user-remove.response.dto";
import { UserUpdateResponseDto } from "./dtos/user-update.response.dto";
import { UsersService } from "./users.service";
import { UsersSwagger } from "./users.swagger";

@ApiTags(UsersSwagger.tag)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @UsersSwagger.create()
  @Auth(PERMISSION_KEY.USERS_POST)
  create(@Body() data: CreateUserDto): Promise<UserCreateResponseDto> {
    return this.usersService.create(data);
  }

  @Get()
  @UsersSwagger.findAll()
  @Auth(PERMISSION_KEY.USERS_GET)
  findAll(): Promise<UserListResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(":id")
  @UsersSwagger.findOne()
  @Auth(PERMISSION_KEY.USERS_GET)
  findOne(@Param("id", ParseIntPipe) id: number): Promise<UserFindResponseDto> {
    return this.usersService.findOne(id);
  }

  @Patch(":id")
  @UsersSwagger.update()
  @Auth(PERMISSION_KEY.USERS_UPDATE)
  update(@Param("id", ParseIntPipe) id: number, @Body() data: UpdateUserDto): Promise<UserUpdateResponseDto> {
    return this.usersService.update(id, data);
  }

  @Delete(":id")
  @UsersSwagger.remove()
  @Auth(PERMISSION_KEY.USERS_DELETE)
  remove(@Param("id", ParseIntPipe) id: number): Promise<UserRemoveResponseDto> {
    return this.usersService.remove(id);
  }
}
