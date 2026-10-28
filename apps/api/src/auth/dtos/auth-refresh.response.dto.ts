import { ApiProperty } from "@nestjs/swagger";

export class AuthRefreshResponseDto {
  @ApiProperty({
    description: "Access token JWT renovado",
    type: String,
    example: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjF9.c2lnbmF0dXJl",
  })
  accessToken: string;

  @ApiProperty({
    description: "Refresh token JWT renovado",
    type: String,
    example: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjF9.c2lnbmF0dXJl",
  })
  refreshToken: string;

  @ApiProperty({ description: "Validade do access token em segundos", type: Number, example: 900 })
  expiresIn: number;
}
