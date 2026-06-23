import { ApiProperty } from "@nestjs/swagger";
import { $Enums } from "@syntor-isp/database";
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString } from "class-validator";

export class CreateOltDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "Nome amigável da OLT",
    example: "OLT-Matriz-01",
    type: String,
    nullable: false,
    required: true,
  })
  name: string;

  @IsEnum($Enums.olts_brand)
  @ApiProperty({
    description: "Fabricante da OLT",
    enum: $Enums.olts_brand,
    example: $Enums.olts_brand.intelbras,
    nullable: false,
    required: true,
  })
  brand: $Enums.olts_brand;

  @IsEnum($Enums.olts_model)
  @ApiProperty({
    description: "Modelo da OLT",
    enum: $Enums.olts_model,
    example: $Enums.olts_model.intelbras_8820i,
    nullable: false,
    required: true,
  })
  model: $Enums.olts_model;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "Host (IP ou DNS) de acesso à OLT",
    example: "10.0.0.10",
    type: String,
    nullable: false,
    required: true,
  })
  host: string;

  @IsInt()
  @IsPositive()
  @ApiProperty({
    description: "Porta de acesso à OLT",
    example: 22,
    type: Number,
    nullable: false,
    required: true,
  })
  port: number;

  @IsEnum($Enums.olts_protocol)
  @ApiProperty({
    description: "Protocolo de conexão com a OLT",
    enum: $Enums.olts_protocol,
    example: $Enums.olts_protocol.ssh,
    nullable: false,
    required: true,
  })
  protocol: $Enums.olts_protocol;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "Usuário de acesso à OLT",
    example: "admin",
    type: String,
    nullable: false,
    required: true,
  })
  user: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "Senha de acesso à OLT (armazenada criptografada)",
    example: "minha-senha-secreta",
    type: String,
    nullable: false,
    required: true,
  })
  password: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @ApiProperty({
    description: "Timeout (ms) aplicado aos comandos da OLT",
    example: 30000,
    type: Number,
    nullable: true,
    required: false,
  })
  timeout?: number;
}
