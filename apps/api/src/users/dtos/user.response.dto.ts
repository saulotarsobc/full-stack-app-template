import { ApiProperty } from "@nestjs/swagger";

export class UserResponseDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({ type: String, example: "Jane Doe" })
  name: string;

  @ApiProperty({ type: String, example: "jane@mail.com" })
  email: string;

  @ApiProperty({ type: Number, nullable: true })
  groupId: number | null;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: string;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: string;
}
