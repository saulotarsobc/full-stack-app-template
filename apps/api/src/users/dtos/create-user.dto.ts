import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

export class CreateUserDto {
  @ApiProperty({ description: "Nome do usuário", type: String, example: "Jane Doe" })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: "E-mail do usuário", type: String, example: "jane@mail.com" })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ description: "Senha do usuário", type: String, minLength: 6, example: "s3cret!" })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: "Id do grupo do usuário", type: Number, required: false, nullable: true })
  @IsOptional()
  @IsInt()
  groupId?: number;
}
