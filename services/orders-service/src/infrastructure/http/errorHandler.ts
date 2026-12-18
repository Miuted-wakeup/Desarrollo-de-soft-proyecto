import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../../domain/errors";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json({ error: { code: err.code, message: err.message } });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "SOLICITUD_INVALIDA",
        message: err.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; "),
      },
    });
  }
  console.error(err);
  return res.status(500).json({
    error: { code: "ERROR_INTERNO", message: "Error interno del servidor" },
  });
};
