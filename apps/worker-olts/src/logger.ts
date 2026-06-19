export type LogLevel = "debug" | "info" | "warn" | "error";

export class Logger {
  prefix: string;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  debug(msg: string, ctx?: Record<string, unknown>): void {
    this.write("debug", this.prefix, msg, ctx);
  }

  info(msg: string, ctx?: Record<string, unknown>): void {
    this.write("info", this.prefix, msg, ctx);
  }

  warn(msg: string, ctx?: Record<string, unknown>): void {
    this.write("warn", this.prefix, msg, ctx);
  }

  error(msg: string, ctx?: Record<string, unknown>): void {
    this.write("error", this.prefix, msg, ctx);
  }

  write(level: LogLevel, prefix: string, msg: string, ctx?: Record<string, unknown>): void {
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
}
