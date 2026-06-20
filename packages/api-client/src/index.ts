// Funções por endpoint geradas pelo Orval (axios-functions).
export * from "./generated/client.js";
// Tipos das DTOs / models gerados pelo Orval.
export * from "./generated/client.schemas.js";
// Instância axios compartilhada e configuração (baseURL, auth).
export { apiClient, axiosMutator, configureApiClient, type ConfigureApiClientOptions } from "./axios.mutator.js";
