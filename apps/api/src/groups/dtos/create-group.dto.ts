import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateGroupDto {
  @ApiProperty({ description: "Nome do grupo", type: String, example: "admins" })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: "Descrição do grupo", type: String, required: false, nullable: true })
  @IsOptional()
  @IsString()
  description?: string;
}
