import crypto from 'crypto';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../middlewares/error.middleware.js';
import { logger } from '../../utils/logger.js';
import type { Pagamento } from '@prisma/client';

function getMercadoPagoClient(): Payment | null {
  if (!env.mercadoPago.accessToken) {
    return null;
  }
  const client = new MercadoPagoConfig({
    accessToken: env.mercadoPago.accessToken,
  });
  return new Payment(client);
}

export function validarAssinaturaWebhook(
  payload: string,
  assinaturaRecebida: string | undefined
): boolean {
  if (!env.mercadoPago.webhookSecret) return true;

  if (!assinaturaRecebida) return false;

  const assinaturaEsperada = crypto
    .createHmac('sha256', env.mercadoPago.webhookSecret)
    .update(payload)
    .digest('hex');

  try {
    const bufRecebida = Buffer.from(assinaturaRecebida, 'utf8');
    const bufEsperada = Buffer.from(assinaturaEsperada, 'utf8');

    if (bufRecebida.length !== bufEsperada.length) {
      return false;
    }

    return crypto.timingSafeEqual(bufRecebida, bufEsperada);
  } catch {
    return false;
  }
}

export interface GerarPixInput {
  agendamentoId: string;
  valor?: number;
  descricao?: string;
}

export async function gerarPix(
  estabelecimentoId: string,
  { agendamentoId, valor, descricao }: GerarPixInput
): Promise<Pagamento> {
  const agendamento = await prisma.agendamento.findFirst({
    where: { id: agendamentoId, estabelecimentoId },
    include: { servico: true },
  });

  if (!agendamento) {
    throw new AppError('Agendamento não encontrado', 404);
  }

  const valorFinal = valor ?? agendamento.servico.preco;

  let pagamento: Pagamento | null = agendamento.pagamentoId
    ? await prisma.pagamento.findUnique({ where: { id: agendamento.pagamentoId } })
    : null;

  if (!pagamento) {
    pagamento = await prisma.pagamento.create({
      data: {
        valor: valorFinal,
        metodo: 'pix',
        status: 'pendente',
      },
    });

    await prisma.agendamento.update({
      where: { id: agendamentoId },
      data: { pagamentoId: pagamento.id },
    });
  }

  const paymentClient = getMercadoPagoClient();

  if (!paymentClient) {
    const mockPix = `00020126580014BR.GOV.BCB.PIX0136${pagamento.id}520400005303986540${valorFinal.toFixed(2)}5802BR5925AgendaPRO6009SAO PAULO62070503***6304ABCD`;
    return prisma.pagamento.update({
      where: { id: pagamento.id },
      data: {
        pixCopiaECola: mockPix,
        pixQrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(mockPix)}`,
      },
    });
  }

  try {
    const resultado = await paymentClient.create({
      body: {
        transaction_amount: valorFinal,
        description: descricao || `Agendamento AgendaPRO - ${agendamento.servico.nome}`,
        payment_method_id: 'pix',
        payer: { email: 'cliente@agendapro.com.br' },
      },
    });

    const pixData = resultado.point_of_interaction?.transaction_data;

    return prisma.pagamento.update({
      where: { id: pagamento.id },
      data: {
        mercadoPagoId: String(resultado.id),
        pixQrCode: pixData?.qr_code_base64 || pixData?.ticket_url || null,
        pixCopiaECola: pixData?.qr_code || null,
        status: resultado.status === 'approved' ? 'pago' : 'pendente',
      },
    });
  } catch (error) {
    logger.error('Erro Mercado Pago PIX', error);
    throw new AppError('Falha ao gerar pagamento PIX', 502);
  }
}

export async function buscarPorId(
  estabelecimentoId: string,
  id: string
): Promise<Pagamento> {
  const pagamento = await prisma.pagamento.findFirst({
    where: {
      id,
      agendamentos: { some: { estabelecimentoId } },
    },
    include: { agendamentos: true },
  });

  if (!pagamento) {
    throw new AppError('Pagamento não encontrado', 404);
  }

  return pagamento;
}

export interface WebhookPayload {
  type?: string;
  data?: { id?: string | number };
}

export async function processarWebhook(
  dados: WebhookPayload
): Promise<{ processado: boolean; motivo?: string }> {
  const { type, data } = dados;

  if (type !== 'payment' || !data?.id) {
    return { processado: false };
  }

  const paymentClient = getMercadoPagoClient();

  if (!paymentClient) {
    return { processado: false, motivo: 'MP não configurado' };
  }

  const pagamentoMP = await paymentClient.get({ id: String(data.id) });
  const mercadoPagoId = String(pagamentoMP.id);

  const pagamento = await prisma.pagamento.findFirst({
    where: { mercadoPagoId },
  });

  if (!pagamento) {
    return { processado: false, motivo: 'Pagamento não encontrado' };
  }

  const statusMap: Record<string, string> = {
    approved: 'pago',
    refunded: 'reembolsado',
    cancelled: 'pendente',
  };

  const statusMp = pagamentoMP.status ?? 'pending';

  await prisma.pagamento.update({
    where: { id: pagamento.id },
    data: { status: statusMap[statusMp] || 'pendente' },
  });

  return { processado: true };
}
