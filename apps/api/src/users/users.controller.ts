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
  @Auth(PERMISSION_KEY.POST_USERS)
  @UsersSwagger.create()
  create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(dto);
  }

  @Get()
  @Auth(PERMISSION_KEY.GET_USERS)
  @UsersSwagger.findAll()
  findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(":id")
  @Auth(PERMISSION_KEY.GET_USERS)
  @UsersSwagger.findOne()
  findOne(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  @Patch(":id")
  @Auth(PERMISSION_KEY.UPDATE_USERS)
  @UsersSwagger.update()
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateUserDto): Promise<UserResponseDto> {
    return this.usersService.update(id, dto);
  }

  @Delete(":id")
  @Auth(PERMISSION_KEY.DELETE_USERS)
  @UsersSwagger.remove()
  remove(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.remove(id);
  }
}
