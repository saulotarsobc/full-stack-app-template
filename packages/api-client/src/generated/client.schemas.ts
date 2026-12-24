/**
 * Indica que a API está respondendo.
 */
export type AppHealthResponseDtoStatus = 'ok';
export interface AppHealthResponseDto {
  /** Indica que a API está respondendo. */
  status: AppHealthResponseDtoStatus;
}

