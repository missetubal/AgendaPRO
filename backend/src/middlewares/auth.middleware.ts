import type { Request, Response, NextFunction } from 'express';
import { verificarAccessToken, extrairTokenDoHeader } from '../config/auth.js';
import { prisma } from '../config/database.js';
import { AppError } from './error.middleware.js';
import type { UsuarioAutenticado } from '../types/index.js';

function parseRole(role: string): UsuarioAutenticado['role'] {
  return role === 'admin' ? 'admin' : 'colaborador';
}

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extrairTokenDoHeader(req.headers.authorization);

    if (!token) {
      throw new AppError('Token de autenticação não informado', 401);
    }

    const payload = verificarAccessToken(token);

    const colaborador = await prisma.colaborador.findUnique({
      where: { id: payload.colaboradorId },
      include: { estabelecimento: true },
    });

    if (!colaborador || !colaborador.ativo) {
      throw new AppError('Usuário não encontrado ou inativo', 401);
    }

    if (!colaborador.estabelecimento.ativo) {
      throw new AppError('Estabelecimento inativo', 403);
    }

    req.usuario = {
      colaboradorId: colaborador.id,
      estabelecimentoId: colaborador.estabelecimentoId,
      role: parseRole(colaborador.role),
      email: colaborador.email,
      nome: colaborador.nome,
    };

    next();
  } catch (error) {
    const err = error as Error & { name?: string };
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      next(new AppError('Token inválido ou expirado', 401));
      return;
    }
    next(error);
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.usuario?.role !== 'admin') {
    next(new AppError('Acesso restrito a administradores', 403));
    return;
  }
  next();
}
