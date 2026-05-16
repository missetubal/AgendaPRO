import type { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service.js';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await authService.registrar(req.body);
    res.status(201).json({ sucesso: true, dados: resultado });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, senha } = req.body;
    const resultado = await authService.login(email, senha);
    res.json({ sucesso: true, dados: resultado });
  } catch (error) {
    next(error);
  }
}

export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const resultado = await authService.refresh(refreshToken);
    res.json({ sucesso: true, dados: resultado });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const resultado = await authService.logout(refreshToken);
    res.json({ sucesso: true, dados: resultado });
  } catch (error) {
    next(error);
  }
}
