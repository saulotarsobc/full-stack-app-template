export interface AppStatusResponseDto {
  /** Status da aplicação */
  status: string;
}

export interface OltsProvisionDto {
  /** ID da OLT a ser provisionada */
  olt_id: string;
  /** ID da ONT a ser provisionada */
  ont_id: string;
}

export interface OltsDeprovisionDto {
  /** ID da OLT a ser desprovisionada */
  olt_id: string;
  /** ID da ONT a ser desprovisionada */
  ont_id: string;
}

export interface OltsRebootDto {
  /** ID da OLT */
  olt_id: string;
  /** ID da ONT a ser rebootada */
  ont_id: string;
}

export interface BrasDisconnectDto {
  /** ID da BRAS onde o cliente está conectado */
  bras_id: string;
  /** ID do cliente a ser desconectado */
  client_id: string;
}

