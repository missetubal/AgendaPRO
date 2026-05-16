import type { Request, Response, NextFunction } from 'express';
import * as clienteService from './cliente.service.js';
import { parametroString } from '../../utils/params.js';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await clienteService.listar(
      req.usuario!.estabelecimentoId,
      parametroString(req.query.busca) || undefined
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function criar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await clienteService.criar(req.usuario!.estabelecimentoId, req.body);
    res.status(201).json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await clienteService.atualizar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function historico(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await clienteService.historico(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
