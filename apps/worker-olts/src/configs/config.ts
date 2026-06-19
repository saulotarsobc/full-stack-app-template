import dotenv from "dotenv";
dotenv.config();

import { createLogger } from "../logger.js";

const log = createLogger("CONFIG");

export interface Config {
  rabbitURL: string;
}

export function load(): Config {
  const rabbitURL = process.env["RABBITMQ_URL"];

  if (!rabbitURL) {
    log.error("RABBITMQ_URL não está definido — abortando");
    process.exit(1);
  }

  if (!/^amqps?:\/\/.+/.test(rabbitURL)) {
    log.error("RABBITMQ_URL não parece uma URL AMQP válida — abortando", {
      value: rabbitURL,
    });
    process.exit(1);
  }

  log.info("Config carregada", {
    rabbitURL: rabbitURL.replace(/:\/\/.*@/, "://<redacted>@"),
  });

  return { rabbitURL };
}
