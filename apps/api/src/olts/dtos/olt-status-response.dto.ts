import { ApiProperty } from "@nestjs/swagger";

export class OltTemperatureSensorDto {
  @ApiProperty({ description: "Nome do sensor", example: "Sensor 1" })
  name: string;

  @ApiProperty({ description: "Temperatura em graus Celsius", example: 42.5 })
  valueC: number;
}

export class OltFanDto {
  @ApiProperty({ description: "Nome do cooler", example: "Fan 1" })
  name: string;

  @ApiProperty({ description: "Status do cooler", example: "Running" })
  status: string;
}

export class OltStatusResponseDto {
  @ApiProperty({ description: "Uptime do equipamento", example: "5d 3h 12m" })
  uptime: string;

  @ApiProperty({ description: "Sensores de temperatura", type: () => OltTemperatureSensorDto, isArray: true })
  temperatureSensors: OltTemperatureSensorDto[];

  @ApiProperty({ description: "Leitura consolidada de temperatura", example: "Normal" })
  temperatureReading: string;

  @ApiProperty({ description: "Status dos coolers", type: () => OltFanDto, isArray: true })
  fans: OltFanDto[];
}
