import axios, { type AxiosRequestConfig } from "axios";

export const apiClient = axios.create({
  baseURL: process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
});

export async function axiosMutator<T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>({ ...config, ...options });
  return response.data;
}
