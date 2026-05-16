import type { Request, Response, NextFunction } from 'express';
import * as agendamentoService from './agendamento.service.js';
import type { StatusAgendamento, FiltrosAgendamento } from '../../types/index.js';
import { parametroString } from '../../utils/params.js';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await agendamentoService.listar(
      req.usuario!.estabelecimentoId,
      req.query as unknown as FiltrosAgendamento
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function criar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await agendamentoService.criar(req.usuario!.estabelecimentoId, req.body);
    res.status(201).json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await agendamentoService.atualizar(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function atualizarStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dados = await agendamentoService.atualizarStatus(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id),
      req.body.status as StatusAgendamento
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function disponibilidade(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dados = await agendamentoService.buscarDisponibilidade(
      req.usuario!.estabelecimentoId,
      req.query as unknown as Parameters<typeof agendamentoService.buscarDisponibilidade>[1]
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function dashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await agendamentoService.resumoDashboard(req.usuario!.estabelecimentoId);
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
