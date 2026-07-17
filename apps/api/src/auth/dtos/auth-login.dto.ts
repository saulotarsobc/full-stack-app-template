import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class AuthLoginDto {
  @ApiProperty({
    description: "E-mail do usuário",
    type: String,
    example: "root@mail.com",
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: "Senha do usuário",
    type: String,
    example: "change_me",
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}
