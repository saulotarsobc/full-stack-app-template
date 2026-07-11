import type {
  AppStatusResponseDto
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
      {url: `/app/status`, method: 'GET'
    },
      options);
    }

export type AppControllerStatusResult = NonNullable<Awaited<ReturnType<typeof appControllerStatus>>>
