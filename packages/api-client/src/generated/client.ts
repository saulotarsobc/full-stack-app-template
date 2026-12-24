import type {
  AppHealthResponseDto
} from './client.schemas.js';

import { axiosMutator } from '../axios.mutator.js';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


  /**
 * Confirma que o servidor responde a requisições HTTP, sem consultar serviços externos.
 * @summary Verificar disponibilidade da API
 */
export const appControllerHealth = (

 options?: SecondParameter<typeof axiosMutator<AppHealthResponseDto>>,) => {
      return axiosMutator<AppHealthResponseDto>(
      {url: `/health`, method: 'GET'
    },
      options);
    }

export type AppControllerHealthResult = NonNullable<Awaited<ReturnType<typeof appControllerHealth>>>
