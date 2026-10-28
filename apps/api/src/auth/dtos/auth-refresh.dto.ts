import { ApiProperty } from "@nestjs/swagger";
import { IsJWT, IsNotEmpty } from "class-validator";

export class AuthRefreshDto {
  @ApiProperty({
    description: "Refresh token emitido no login",
    type: String,
    example: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjF9.c2lnbmF0dXJl",
  })
  @IsNotEmpty()
  @IsJWT()
  refreshToken: string;
}
