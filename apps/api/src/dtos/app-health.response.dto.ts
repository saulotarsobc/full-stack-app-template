import { ApiProperty } from "@nestjs/swagger";

export class AppHealthResponseDto {
  @ApiProperty({
    description: "Indica que a API está respondendo.",
    type: String,
    enum: ["ok"],
    example: "ok",
  })
  status!: "ok";
}
