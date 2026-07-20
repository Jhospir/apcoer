import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';

  // Traducir errores conocidos de PostgreSQL
  if (err.code === '23505') { // unique_violation
    statusCode = 400;
    message = 'El registro (correo, CI, código u otro dato único) ya existe.';
  } else if (err.code === '23503') { // foreign_key_violation
    statusCode = 400;
    message = 'No se puede realizar la acción debido a que el recurso tiene dependencias asociadas.';
  }

  // Registrar en consola el error si no es un error de cliente (operacional)
  if (statusCode === 500) {
    console.error('💥 ERROR NO CONTROLADO:', err);
  } else {
    console.warn(`⚠️ Error de cliente (${statusCode}): ${message}`);
  }

  res.status(statusCode).json({
    error: message
  });
};
