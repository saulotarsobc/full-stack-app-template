import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsInt, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateUserDto {
  @ApiProperty({ description: "Nome do usuário", type: String, required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "E-mail do usuário", type: String, required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: "Nova senha do usuário", type: String, minLength: 6, required: false })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({
    description: "Id do grupo do usuário (null para remover do grupo)",
    type: Number,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  groupId?: number | null;
}
