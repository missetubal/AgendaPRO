import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { AppError } from './error.middleware.js';

type SchemaComPartes = ZodSchema<{
  body?: unknown;
  query?: unknown;
  params?: unknown;
}>;

export function validate(schema: SchemaComPartes) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const dados = {
        body: req.body,
        query: req.query,
        params: req.params,
      };

      const resultado = schema.parse(dados) as {
        body?: typeof req.body;
        query?: typeof req.query;
        params?: typeof req.params;
      };

      if (resultado.body !== undefined) req.body = resultado.body;
      if (resultado.query !== undefined) req.query = resultado.query;
      if (resultado.params !== undefined) req.params = resultado.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const mensagens = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`);
        next(new AppError(mensagens.join('; '), 422));
        return;
      }
      next(error);
    }
  };
}
