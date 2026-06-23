import { env } from "@syntor-isp/env";
import { Logger } from "../logger.js";

const log = new Logger("CONFIG");

export interface Config {
  rabbitURL: string;
}

export function load(): Config {
  // A validação (presença + formato amqp:// da RABBITMQ_URL) vive no schema zod
  // de @syntor-isp/env; o acesso abaixo dispara a validação e lança em caso de erro.
  const rabbitURL = env.RABBITMQ_URL;

  log.info("Config carregada", {
    rabbitURL: rabbitURL.replace(/:\/\/.*@/, "://<redacted>@"),
  });

  return { rabbitURL };
}
