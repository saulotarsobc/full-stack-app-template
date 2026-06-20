/**
 * Extrai uma mensagem legível de um erro vindo do client Orval/axios.
 * A API NestJS responde erros no formato { statusCode, message, error },
 * onde `message` pode ser string ou string[] (erros de validação).
 *
 * Detecta a forma do erro estruturalmente para não depender de `axios`
 * diretamente no app web (que só o consome via @syntor-isp/api-client).
 */
export function getApiErrorMessage(error: unknown, fallback = "Ocorreu um erro inesperado."): string {
  if (error && typeof error === "object") {
    const response = (error as { response?: { data?: { message?: string | string[] } } }).response;
    const message = response?.data?.message;
    if (message) {
      return Array.isArray(message) ? message.join(", ") : message;
    }
    const plain = (error as { message?: string }).message;
    if (plain) {
      return plain;
    }
  }
  return fallback;
}
