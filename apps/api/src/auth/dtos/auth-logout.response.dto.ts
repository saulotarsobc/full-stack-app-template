import { ApiProperty } from "@nestjs/swagger";

export class AuthLogoutResponseDto {
  @ApiProperty({ description: "Indica que as sessões foram revogadas", type: Boolean, example: true })
  success: boolean;
}
