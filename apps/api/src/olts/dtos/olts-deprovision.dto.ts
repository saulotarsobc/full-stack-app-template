import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsUUID } from "class-validator";

export class OltsDeprovisionDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: "Identificador único da OLT",
    example: 1,
    type: Number,
    nullable: false,
  })
  id: number;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: "ID da ONT a ser desprovisionada",
    example: "bbbb2222-3333-4444-5555-666666666666",
    type: String,
    nullable: false,
    required: true,
  })
  ont_id: string;
}
