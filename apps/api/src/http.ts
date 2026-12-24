import { ArgumentsHost, Catch, ExceptionFilter, HttpException, INestApplication, Logger } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { STATUS_CODES } from "node:http";

const logger = new Logger("HTTP");

@Catch()
class HttpErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const requestId = response.getHeader("x-request-id");
    const exception = error instanceof HttpException ? error : undefined;
    const statusCode = exception?.getStatus() ?? 500;
    if (statusCode >= 500) logger.error({ requestId, error: error instanceof Error ? error.name : "UnknownError" });
    if (response.headersSent) return response.end();

    const body = exception?.getResponse();
    const message = typeof body === "object" && "message" in body ? body.message : body;
    response.status(statusCode).json({
      statusCode,
      requestId,
      message:
        statusCode >= 500
          ? "Erro interno do servidor"
          : statusCode === 404
            ? "Não encontrado"
            : typeof message === "string" ||
                (Array.isArray(message) && message.every((item) => typeof item === "string"))
              ? message
              : STATUS_CODES[statusCode],
    });
  }
}

export function configureHttp(app: INestApplication) {
  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID();
    const start = performance.now();
    res.setHeader("x-request-id", requestId);
    res.once("finish", () => {
      logger.log({
        requestId,
        method: req.method,
        route: (req.route as { path?: string } | undefined)?.path ?? "unmatched",
        statusCode: res.statusCode,
        durationMs: Math.round(performance.now() - start),
      });
    });
    next();
  });
  app.useGlobalFilters(new HttpErrorFilter());
}
