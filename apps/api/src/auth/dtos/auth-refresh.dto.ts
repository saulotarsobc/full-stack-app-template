import { ApiProperty } from "@nestjs/swagger";
import { IsJWT, IsNotEmpty } from "class-validator";

export class AuthRefreshDto {
  @ApiProperty({
    description: "Refresh token emitido no login",
    type: String,
  })
  @IsNotEmpty()
  @IsJWT()
  refreshToken: string;
}
