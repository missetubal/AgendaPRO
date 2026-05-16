import type { Request, Response, NextFunction } from 'express';
import * as servicoService from './servico.service.js';
import { parametroString } from '../../utils/params.js';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const apenasAtivos = req.query.ativos === 'true';
    const dados = await servicoService.listar(req.usuario!.estabelecimentoId, apenasAtivos);
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function criar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await servicoService.criar(req.usuario!.estabelecimentoId, req.body);
    res.status(201).json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await servicoService.atualizar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function desativar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await servicoService.desativar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
