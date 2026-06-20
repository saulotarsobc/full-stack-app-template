export interface AppStatusResponseDto {
  /** Status da aplicação */
  status: string;
}

/**
 * Fabricante da OLT
 */
export type CreateOltDtoBrand = 'intelbras' | 'fiberhome';
/**
 * Modelo da OLT
 */
export type CreateOltDtoModel = 'intelbras_8820i' | 'intelbras_g8' | 'intelbras_g16';
/**
 * Protocolo de conexão com a OLT
 */
export type CreateOltDtoProtocol = 'ssh' | 'telnet';
export interface CreateOltDto {
  /** Nome amigável da OLT */
  name: string;
  /** Fabricante da OLT */
  brand: CreateOltDtoBrand;
  /** Modelo da OLT */
  model: CreateOltDtoModel;
  /** Host (IP ou DNS) de acesso à OLT */
  host: string;
  /** Porta de acesso à OLT */
  port: number;
  /** Protocolo de conexão com a OLT */
  protocol: CreateOltDtoProtocol;
  /** Referência da credencial (NUNCA a senha em si) resolvida no momento da conexão */
  credential_ref: string;
  /**
     * Timeout (ms) aplicado aos comandos da OLT
     * @nullable
     */
  timeout?: number | null;
}

/**
 * Fabricante da OLT
 */
export type OltResponseDtoBrand = 'intelbras' | 'fiberhome';
/**
 * Modelo da OLT
 */
export type OltResponseDtoModel = 'intelbras_8820i' | 'intelbras_g8' | 'intelbras_g16';
/**
 * Protocolo de conexão com a OLT
 */
export type OltResponseDtoProtocol = 'ssh' | 'telnet';
export interface OltResponseDto {
  /** Identificador único da OLT */
  id: number;
  /** Nome amigável da OLT */
  name: string;
  /** Fabricante da OLT */
  brand: OltResponseDtoBrand;
  /** Modelo da OLT */
  model: OltResponseDtoModel;
  /** Host (IP ou DNS) de acesso à OLT */
  host: string;
  /** Porta de acesso à OLT */
  port: number;
  /** Protocolo de conexão com a OLT */
  protocol: OltResponseDtoProtocol;
  /** Referência da credencial resolvida no momento da conexão */
  credential_ref: string;
  /**
     * Timeout (ms) aplicado aos comandos da OLT
     * @nullable
     */
  timeout: number | null;
  /** Data de criação do registro */
  created_at: string;
  /** Data da última atualização do registro */
  updated_at: string;
}

/**
 * Fabricante da OLT
 */
export type UpdateOltDtoBrand = 'intelbras' | 'fiberhome';
/**
 * Modelo da OLT
 */
export type UpdateOltDtoModel = 'intelbras_8820i' | 'intelbras_g8' | 'intelbras_g16';
/**
 * Protocolo de conexão com a OLT
 */
export type UpdateOltDtoProtocol = 'ssh' | 'telnet';
export interface UpdateOltDto {
  /** Nome amigável da OLT */
  name?: string;
  /** Fabricante da OLT */
  brand?: UpdateOltDtoBrand;
  /** Modelo da OLT */
  model?: UpdateOltDtoModel;
  /** Host (IP ou DNS) de acesso à OLT */
  host?: string;
  /** Porta de acesso à OLT */
  port?: number;
  /** Protocolo de conexão com a OLT */
  protocol?: UpdateOltDtoProtocol;
  /** Referência da credencial (NUNCA a senha em si) resolvida no momento da conexão */
  credential_ref?: string;
  /**
     * Timeout (ms) aplicado aos comandos da OLT
     * @nullable
     */
  timeout?: number | null;
}

export interface OltsProvisionDto {
  /** Identificador único da OLT */
  id: number;
  /** ID da ONT a ser provisionada */
  ont_id: string;
}

export interface OltsProvisionReponseDto {
  /** ID da tarefa de provisionamento, para consulta posterior */
  task_id: string;
}

export interface OltsDeprovisionDto {
  /** Identificador único da OLT */
  id: number;
  /** ID da ONT a ser desprovisionada */
  ont_id: string;
}

export interface OltsDeprovisionReponseDto {
  /** ID da tarefa de desprovisionamento, para consulta posterior */
  task_id: string;
}

export interface OltsRebootDto {
  /** Identificador único da OLT */
  id: number;
  /** ID da ONT a ser rebootada */
  ont_id: string;
}

export interface OltsRebootResponseDto {
  /** ID da tarefa de reboot, para consulta posterior */
  task_id: string;
}

export interface BrasDisconnectDto {
  /** ID da BRAS onde o cliente está conectado */
  bras_id: string;
  /** ID do cliente a ser desconectado */
  client_id: string;
}

export interface BrasDisconnectResponseDto {
  /** ID da tarefa de desconexão, para consulta posterior */
  task_id: string;
}

