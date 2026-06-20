import { ApiProperty } from "@nestjs/swagger";
import { olts_brand, olts_model, olts_protocol } from "@prisma/client";

export class OltResponseDto {
  @ApiProperty({
    description: "Identificador único da OLT",
    example: 1,
    type: Number,
    nullable: false,
  })
  id: number;

  @ApiProperty({
    description: "Nome amigável da OLT",
    example: "OLT-Matriz-01",
    type: String,
    nullable: false,
  })
  name: string;

  @ApiProperty({
    description: "Fabricante da OLT",
    enum: olts_brand,
    example: olts_brand.intelbras,
    nullable: false,
  })
  brand: olts_brand;

  @ApiProperty({
    description: "Modelo da OLT",
    enum: olts_model,
    example: olts_model.intelbras_8820i,
    nullable: false,
  })
  model: olts_model;

  @ApiProperty({
    description: "Host (IP ou DNS) de acesso à OLT",
    example: "10.0.0.10",
    type: String,
    nullable: false,
  })
  host: string;

  @ApiProperty({
    description: "Porta de acesso à OLT",
    example: 22,
    type: Number,
    nullable: false,
  })
  port: number;

  @ApiProperty({
    description: "Protocolo de conexão com a OLT",
    enum: olts_protocol,
    example: olts_protocol.ssh,
    nullable: false,
  })
  protocol: olts_protocol;

  @ApiProperty({
    description: "Referência da credencial resolvida no momento da conexão",
    example: "olt:matriz-01",
    type: String,
    nullable: false,
  })
  credential_ref: string;

  @ApiProperty({
    description: "Timeout (ms) aplicado aos comandos da OLT",
    example: 30000,
    type: Number,
    nullable: true,
  })
  timeout: number | null;

  @ApiProperty({
    description: "Data de criação do registro",
    example: "2026-06-20T12:00:00.000Z",
    type: String,
    nullable: false,
  })
  created_at: Date;

  @ApiProperty({
    description: "Data da última atualização do registro",
    example: "2026-06-20T12:00:00.000Z",
    type: String,
    nullable: false,
  })
  updated_at: Date;
}
