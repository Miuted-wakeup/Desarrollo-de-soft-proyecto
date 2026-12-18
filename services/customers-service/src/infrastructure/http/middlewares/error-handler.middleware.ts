import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../../domain/errors/domain-errors";

interface BodyParserError {
  readonly type?: string;
  readonly status?: number;
  readonly statusCode?: number;
}

export function errorHandlerMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  const bodyErr = error as BodyParserError | null;
  if (
    bodyErr &&
    typeof bodyErr === "object" &&
    (bodyErr.type === "entity.too.large" || bodyErr.status === 413 || bodyErr.statusCode === 413)
  ) {
    res.status(413).json({
      error: {
        code: "INVALID_BODY",
        message: "Cuerpo demasiado grande",
      },
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    bodyErr &&
    (bodyErr.type === "entity.parse.failed" || bodyErr.status === 400 || bodyErr.statusCode === 400)
  ) {
    res.status(400).json({
      error: {
        code: "INVALID_BODY",
        message: "Cuerpo JSON inválido",
      },
    });
    return;
  }

  console.error("[customers-service] Unhandled error:", error);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Ocurrió un error interno procesando la solicitud",
    },
  });
}
