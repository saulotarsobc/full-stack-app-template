import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class UpdateGroupDto {
  @ApiProperty({ description: "Nome do grupo", type: String, required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "Descrição do grupo", type: String, required: false, nullable: true })
  @IsOptional()
  @IsString()
  description?: string;
}
