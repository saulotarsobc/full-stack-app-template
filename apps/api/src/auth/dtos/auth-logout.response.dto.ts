import { ApiProperty } from "@nestjs/swagger";

export class AuthLogoutResponseDto {
  @ApiProperty({ type: Boolean, example: true })
  success: boolean;
}
