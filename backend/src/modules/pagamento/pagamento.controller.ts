import type { Request, Response, NextFunction } from 'express';
import * as pagamentoService from './pagamento.service.js';
import { parametroString } from '../../utils/params.js';

export async function gerarPix(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await pagamentoService.gerarPix(req.usuario!.estabelecimentoId, req.body);
    res.status(201).json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function buscar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dados = await pagamentoService.buscarPorId(
      req.usuario!.estabelecimentoId,
      parametroString(req.params.id)
    );
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}

export async function webhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const assinatura = req.headers['x-signature'] as string | undefined;
    const payload = JSON.stringify(req.body);

    if (!pagamentoService.validarAssinaturaWebhook(payload, assinatura)) {
      res.status(401).json({ sucesso: false, mensagem: 'Assinatura inválida' });
      return;
    }

    const dados = await pagamentoService.processarWebhook(req.body);
    res.json({ sucesso: true, dados });
  } catch (error) {
    next(error);
  }
}
