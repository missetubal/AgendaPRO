import type { Request, Response, NextFunction } from 'express';
import * as colaboradorService from './colaborador.service.js';
import { parametroString } from '../../utils/params.js';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await colaboradorService.listar(req.usuario!.estabelecimentoId);
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function criar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await colaboradorService.criar(req.usuario!.estabelecimentoId, req.body);
    res.status(201).json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await colaboradorService.atualizar(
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
    const dados = await colaboradorService.desativar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function agenda(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await colaboradorService.agendaPorData(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      parametroString(req.query.data)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
