export type LogLevel = "debug" | "info" | "warn" | "error";

export interface Logger {
  debug(msg: string, ctx?: Record<string, unknown>): void;
  info(msg: string, ctx?: Record<string, unknown>): void;
  warn(msg: string, ctx?: Record<string, unknown>): void;
  error(msg: string, ctx?: Record<string, unknown>): void;
}

function write(level: LogLevel, prefix: string, msg: string, ctx?: Record<string, unknown>): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    prefix,
    msg,
    ...ctx,
  });

  if (level === "error" || level === "warn") {
    process.stderr.write(line + "\n");
  } else {
    process.stdout.write(line + "\n");
  }
}

export function createLogger(prefix: string): Logger {
  return {
    debug: (msg, ctx) => write("debug", prefix, msg, ctx),
    info: (msg, ctx) => write("info", prefix, msg, ctx),
    warn: (msg, ctx) => write("warn", prefix, msg, ctx),
    error: (msg, ctx) => write("error", prefix, msg, ctx),
  };
}
