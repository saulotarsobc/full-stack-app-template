import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";

/**
 * Base URL padrão. Resolve de variáveis de ambiente quando disponíveis
 * (browser/Next usa `NEXT_PUBLIC_API_URL`, runtime Node usa `API_URL`),
 * caindo para localhost em dev. Pode ser sobrescrita em runtime com
 * `configureApiClient`.
 *
 * IMPORTANTE: `process.env.NEXT_PUBLIC_API_URL` precisa aparecer como
 * expressão literal (sem alias) para que o Next faça o inline do valor no
 * bundle do browser. O fallback `API_URL` só existe em runtime Node.
 */
function resolveDefaultBaseURL(): string {
  const publicUrl = process.env.NEXT_PUBLIC_API_URL;
  if (publicUrl) return publicUrl;

  if (typeof process !== "undefined" && process.env?.API_URL) return process.env.API_URL;

  return "http://localhost:3000";
}

/**
 * Instância axios compartilhada usada por todas as funções geradas pelo Orval.
 * Consumidores podem adicionar interceptors diretamente ou usar
 * `configureApiClient` para os casos comuns (baseURL + token).
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: resolveDefaultBaseURL(),
});

export interface ConfigureApiClientOptions {
  /** Sobrescreve a baseURL da instância compartilhada. */
  baseURL?: string;
  /**
   * Função que retorna o token JWT (ou null/undefined quando não autenticado).
   * Quando fornecida, registra um interceptor que injeta
   * `Authorization: Bearer <token>` em cada requisição.
   */
  getToken?: () => string | null | undefined | Promise<string | null | undefined>;
}

let authInterceptorId: number | null = null;

/**
 * Configura a instância compartilhada para um consumidor (web, scripts, etc.).
 * Idempotente quanto ao interceptor de auth: chamadas repetidas substituem o
 * interceptor anterior em vez de empilhar.
 */
export function configureApiClient(options: ConfigureApiClientOptions): void {
  if (options.baseURL) {
    apiClient.defaults.baseURL = options.baseURL;
  }

  if (options.getToken) {
    if (authInterceptorId !== null) {
      apiClient.interceptors.request.eject(authInterceptorId);
    }
    const getToken = options.getToken;
    authInterceptorId = apiClient.interceptors.request.use(async (config) => {
      const token = await getToken();
      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
      }
      return config;
    });
  }
}

/**
 * Mutator referenciado pelo Orval (`override.mutator.name`). Cada função gerada
 * delega para cá; devolvemos diretamente o `data` da resposta.
 */
export const axiosMutator = <T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> => {
  return apiClient({ ...config, ...options }).then(({ data }) => data as T);
};

export default axiosMutator;
