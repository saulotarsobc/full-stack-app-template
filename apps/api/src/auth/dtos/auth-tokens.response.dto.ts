import { ApiProperty } from "@nestjs/swagger";

export class AuthTokensResponseDto {
  @ApiProperty({ description: "Access token JWT (curta duração)", type: String })
  accessToken: string;

  @ApiProperty({ description: "Refresh token JWT (longa duração)", type: String })
  refreshToken: string;

  @ApiProperty({ description: "Validade do access token em segundos", type: Number, example: 900 })
  expiresIn: number;
}
