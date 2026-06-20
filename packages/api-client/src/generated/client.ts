import type {
  AppStatusResponseDto,
  BrasDisconnectDto,
  OltsDeprovisionDto,
  OltsProvisionDto,
  OltsRebootDto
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

export const oltsControllerProvision = (
    oltsProvisionDto: OltsProvisionDto,
 options?: SecondParameter<typeof axiosMutator<void>>,) => {
      return axiosMutator<void>(
      {url: `/olts/provision`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsProvisionDto
    },
      options);
    }

export const oltsControllerDeprovision = (
    oltsDeprovisionDto: OltsDeprovisionDto,
 options?: SecondParameter<typeof axiosMutator<void>>,) => {
      return axiosMutator<void>(
      {url: `/olts/deprovision`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsDeprovisionDto
    },
      options);
    }

export const oltsControllerReboot = (
    oltsRebootDto: OltsRebootDto,
 options?: SecondParameter<typeof axiosMutator<void>>,) => {
      return axiosMutator<void>(
      {url: `/olts/reboot`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: oltsRebootDto
    },
      options);
    }

export const brasControllerDisconnect = (
    brasDisconnectDto: BrasDisconnectDto,
 options?: SecondParameter<typeof axiosMutator<void>>,) => {
      return axiosMutator<void>(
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
