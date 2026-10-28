import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsInt, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateUserDto {
  @ApiPropertyOptional({ description: "Nome do usuário", type: String, example: "Jane Doe" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: "E-mail do usuário", type: String, example: "jane@mail.com" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: "Nova senha do usuário",
    type: String,
    minLength: 6,
    nullable: true,
    example: "s3cret!",
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ description: "Id do grupo do usuário", type: Number, example: 1 })
  @IsOptional()
  @IsInt()
  group_id?: number;
}
