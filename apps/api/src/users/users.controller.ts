import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../auth/decorators/auth.decorator";
import { PERMISSION_KEY } from "../shared/enums/permission-key.enum";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { UserResponseDto } from "./dtos/user.response.dto";
import { UsersService } from "./users.service";
import { UsersSwagger } from "./users.swagger";

@ApiTags(UsersSwagger.tag)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Auth(PERMISSION_KEY.USERS_POST)
  @UsersSwagger.create()
  create(@Body() data: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(data);
  }

  @Get()
  @Auth(PERMISSION_KEY.USERS_GET)
  @UsersSwagger.findAll()
  findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(":id")
  @Auth(PERMISSION_KEY.USERS_GET)
  @UsersSwagger.findOne()
  findOne(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  @Patch(":id")
  @Auth(PERMISSION_KEY.USERS_UPDATE)
  @UsersSwagger.update()
  update(@Param("id", ParseIntPipe) id: number, @Body() data: UpdateUserDto): Promise<UserResponseDto> {
    return this.usersService.update(id, data);
  }

  @Delete(":id")
  @Auth(PERMISSION_KEY.USERS_DELETE)
  @UsersSwagger.remove()
  remove(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.remove(id);
  }
}
