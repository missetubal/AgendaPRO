import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(mensagem: string, statusCode = 400) {
    super(mensagem);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function errorMiddleware(
  err: Error & { statusCode?: number; stack?: string },
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || 500;
  const mensagem = err.message || 'Erro interno do servidor';

  logger.error({
    mensagem: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.status(statusCode).json({
    sucesso: false,
    mensagem,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
