import type {
  AppStatusResponseDto,
  BrasDisconnectDto,
  BrasDisconnectResponseDto,
  CreateOltDto,
  OltResponseDto,
  OltStatusResponseDto,
  OltsDeprovisionDto,
  OltsDeprovisionReponseDto,
  OltsProvisionDto,
  OltsProvisionReponseDto,
  OltsRebootDto,
  OltsRebootResponseDto,
  UpdateOltDto
} from './client.schemas.js';

import { axiosMutator } from '../axios.mutator.js';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


  /**
 * Retorna o status da aplicação
 * @summary App status
 */
export const appControllerStatus = (

 options?: SecondParameter<typeof axiosMutator<AppStatusResponseDto>>,) => {
      return axiosMutator<AppStatusResponseDto>(
      {url: `/status`, method: 'GET'
    },
      options);
    }

/**
 * Cria uma OLT no inventário e retorna o registro com seu id gerado.
 * @summary Cadastrar OLT
 */
export const oltsControllerCreate = (
    createOltDto: CreateOltDto,
 options?: SecondParameter<typeof axiosMutator<OltResponseDto>>,) => {
      return axiosMutator<OltResponseDto>(
      {url: `/olts`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createOltDto
    },
      options);
    }

/**
 * Retorna todas as OLTs cadastradas no inventário.
 * @summary Listar OLTs
 */
export const oltsControllerFindAll = (

 options?: SecondParameter<typeof axiosMutator<OltResponseDto[]>>,) => {
      return axiosMutator<OltResponseDto[]>(
      {url: `/olts`, method: 'GET'
    },
      options);
    }

/**
 * Retorna uma OLT pelo seu id.
 * @summary Detalhar OLT
 */
export const oltsControllerFindOne = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<OltResponseDto>>,) => {
      return axiosMutator<OltResponseDto>(
      {url: `/olts/${id}`, method: 'GET'
    },
      options);
    }

/**
 * Atualiza parcialmente os dados de uma OLT pelo seu id.
 * @summary Atualizar OLT
 */
export const oltsControllerUpdate = (
    id: number,
    updateOltDto: UpdateOltDto,
 options?: SecondParameter<typeof axiosMutator<OltResponseDto>>,) => {
      return axiosMutator<OltResponseDto>(
      {url: `/olts/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: updateOltDto
    },
      options);
    }

/**
 * Remove uma OLT do inventário pelo seu id.
 * @summary Remover OLT
 */
export const oltsControllerRemove = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<void>>,) => {
      return axiosMutator<void>(
      {url: `/olts/${id}`, method: 'DELETE'
    },
      options);
    }

/**
 * Enfileira uma tarefa de provisionamento e retorna o task_id.
 * @summary Provisionar OLT
 */
export const oltsControllerProvision = (
    oltsProvisionDto: OltsProvisionDto,
 options?: SecondParameter<typeof axiosMutator<OltsProvisionReponseDto>>,) => {
      return axiosMutator<OltsProvisionReponseDto>(
      {url: `/olts/provision`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsProvisionDto
    },
      options);
    }

/**
 * Enfileira uma tarefa de desprovisionamento e retorna o task_id.
 * @summary Desprovisionar OLT
 */
export const oltsControllerDeprovision = (
    oltsDeprovisionDto: OltsDeprovisionDto,
 options?: SecondParameter<typeof axiosMutator<OltsDeprovisionReponseDto>>,) => {
      return axiosMutator<OltsDeprovisionReponseDto>(
      {url: `/olts/deprovision`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsDeprovisionDto
    },
      options);
    }

/**
 * Enfileira uma tarefa de reboot e retorna o task_id.
 * @summary Reiniciar OLT
 */
export const oltsControllerReboot = (
    oltsRebootDto: OltsRebootDto,
 options?: SecondParameter<typeof axiosMutator<OltsRebootResponseDto>>,) => {
      return axiosMutator<OltsRebootResponseDto>(
      {url: `/olts/reboot`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsRebootDto
    },
      options);
    }

/**
 * Conecta à OLT e retorna uptime, sensores de temperatura e estado dos coolers.
 * @summary Status da OLT
 */
export const oltsControllerStatus = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<OltStatusResponseDto>>,) => {
      return axiosMutator<OltStatusResponseDto>(
      {url: `/olts/status/${id}`, method: 'GET'
    },
      options);
    }

/**
 * Enfileira uma tarefa de desconexão e retorna o task_id.
 * @summary Desconectar cliente do BRAS
 */
export const brasControllerDisconnect = (
    brasDisconnectDto: BrasDisconnectDto,
 options?: SecondParameter<typeof axiosMutator<BrasDisconnectResponseDto>>,) => {
      return axiosMutator<BrasDisconnectResponseDto>(
      {url: `/bras/disconnect`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: brasDisconnectDto
    },
      options);
    }

export type AppControllerStatusResult = NonNullable<Awaited<ReturnType<typeof appControllerStatus>>>
export type OltsControllerCreateResult = NonNullable<Awaited<ReturnType<typeof oltsControllerCreate>>>
export type OltsControllerFindAllResult = NonNullable<Awaited<ReturnType<typeof oltsControllerFindAll>>>
export type OltsControllerFindOneResult = NonNullable<Awaited<ReturnType<typeof oltsControllerFindOne>>>
export type OltsControllerUpdateResult = NonNullable<Awaited<ReturnType<typeof oltsControllerUpdate>>>
export type OltsControllerRemoveResult = NonNullable<Awaited<ReturnType<typeof oltsControllerRemove>>>
export type OltsControllerProvisionResult = NonNullable<Awaited<ReturnType<typeof oltsControllerProvision>>>
export type OltsControllerDeprovisionResult = NonNullable<Awaited<ReturnType<typeof oltsControllerDeprovision>>>
export type OltsControllerRebootResult = NonNullable<Awaited<ReturnType<typeof oltsControllerReboot>>>
export type OltsControllerStatusResult = NonNullable<Awaited<ReturnType<typeof oltsControllerStatus>>>
export type BrasControllerDisconnectResult = NonNullable<Awaited<ReturnType<typeof brasControllerDisconnect>>>
