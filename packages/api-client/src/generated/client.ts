import type {
  AppStatusResponseDto,
  BrasDisconnectDto,
  BrasDisconnectResponseDto,
  OltsDeprovisionDto,
  OltsDeprovisionReponseDto,
  OltsProvisionDto,
  OltsProvisionReponseDto,
  OltsRebootDto,
  OltsRebootResponseDto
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
export type OltsControllerProvisionResult = NonNullable<Awaited<ReturnType<typeof oltsControllerProvision>>>
export type OltsControllerDeprovisionResult = NonNullable<Awaited<ReturnType<typeof oltsControllerDeprovision>>>
export type OltsControllerRebootResult = NonNullable<Awaited<ReturnType<typeof oltsControllerReboot>>>
export type BrasControllerDisconnectResult = NonNullable<Awaited<ReturnType<typeof brasControllerDisconnect>>>
