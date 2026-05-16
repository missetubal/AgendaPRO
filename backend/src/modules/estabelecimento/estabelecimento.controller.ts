import type { Request, Response, NextFunction } from 'express';
import * as estabelecimentoService from './estabelecimento.service.js';
import { parametroString } from '../../utils/params.js';

export async function buscar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await estabelecimentoService.buscarPorId(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await estabelecimentoService.atualizar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function listarHorarios(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dados = await estabelecimentoService.listarHorarios(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizarHorarios(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dados = await estabelecimentoService.atualizarHorarios(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body.horarios
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
