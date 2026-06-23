import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber } from "class-validator";

export class OltsDeprovisionDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: "Identificador único da OLT",
    example: 1,
    type: Number,
    nullable: false,
  })
  olt_id: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: "ID da ONT a ser desprovisionada",
    example: 1,
    type: Number,
    nullable: false,
  })
  ont_id: number;
}
