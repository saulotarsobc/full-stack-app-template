import { Body, Controller, Get, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { AuthenticatedUser } from "./auth.constants";
import { AuthService } from "./auth.service";
import { AuthSwagger } from "./auth.swagger";
import { Auth } from "./decorators/auth.decorator";
import { CurrentUser } from "./decorators/current-user.decorator";
import { AuthLoginDto } from "./dtos/auth-login.dto";
import { AuthLogoutResponseDto } from "./dtos/auth-logout.response.dto";
import { AuthMeResponseDto } from "./dtos/auth-me.response.dto";
import { AuthRefreshDto } from "./dtos/auth-refresh.dto";
import { AuthLoginResponseDto } from "./dtos/auth-login.response.dto";
import { AuthRefreshResponseDto } from "./dtos/auth-refresh.response.dto";

@ApiTags(AuthSwagger.tag)
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @AuthSwagger.login()
  login(@Body() data: AuthLoginDto): Promise<AuthLoginResponseDto> {
    return this.authService.login(data);
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @AuthSwagger.refresh()
  refresh(@Body() data: AuthRefreshDto): Promise<AuthRefreshResponseDto> {
    return this.authService.refresh(data);
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @Auth()
  @AuthSwagger.logout()
  logout(@CurrentUser() user: AuthenticatedUser): Promise<AuthLogoutResponseDto> {
    return this.authService.logout(user.id);
  }

  @Get("me")
  @Auth()
  @AuthSwagger.me()
  me(@CurrentUser() user: AuthenticatedUser): Promise<AuthMeResponseDto> {
    return this.authService.me(user.id);
  }
}
