import cron from 'node-cron';
import twilio from 'twilio';
import type { Agendamento, Cliente, Colaborador, Estabelecimento, Servico } from '@prisma/client';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { agora } from '../utils/agendamento.helpers.js';

type AgendamentoComRelacoes = Agendamento & {
  cliente: Cliente;
  servico: Servico;
  colaborador: Colaborador;
  estabelecimento: Estabelecimento;
};

/**
 * Job node-cron: a cada hora verifica agendamentos nas próximas 24h
 * e envia SMS de lembrete via Twilio (apenas se notificadoEm for null)
 */
export function iniciarJobNotificacoes(): void {
  cron.schedule('0 * * * *', async () => {
    logger.info('[notificacao.job] Iniciando verificação de lembretes');

    try {
      const agoraDate = agora();
      const em24h = new Date(agoraDate.getTime() + 24 * 60 * 60 * 1000);

      const agendamentos = await prisma.agendamento.findMany({
        where: {
          status: { in: ['pendente', 'confirmado'] },
          dataHora: { gte: agoraDate, lte: em24h },
          notificadoEm: null,
        },
        include: {
          cliente: true,
          servico: true,
          colaborador: true,
          estabelecimento: true,
        },
      });

      logger.info(`[notificacao.job] ${agendamentos.length} agendamento(s) para lembrete`);

      for (const agendamento of agendamentos) {
        const enviado = await enviarLembreteSms(agendamento);
        if (enviado) {
          await prisma.agendamento.update({
            where: { id: agendamento.id },
            data: { notificadoEm: new Date() },
          });
        }
      }
    } catch (error) {
      logger.error('[notificacao.job] Erro no job', error);
    }
  });

  logger.info('[notificacao.job] Job de notificações agendado (a cada hora)');
}

async function enviarLembreteSms(agendamento: AgendamentoComRelacoes): Promise<boolean> {
  const { twilio: twilioConfig } = env;

  if (!twilioConfig.accountSid || !twilioConfig.authToken) {
    logger.debug('[notificacao.job] Twilio não configurado - simulando SMS');
    logger.info(
      `[SMS simulado] Para ${agendamento.cliente.telefone}: Lembrete ${agendamento.servico.nome} em ${agendamento.dataHora}`
    );
    return true;
  }

  try {
    const client = twilio(twilioConfig.accountSid, twilioConfig.authToken);

    const dataFormatada = new Date(agendamento.dataHora).toLocaleString('pt-BR');

    await client.messages.create({
      body: `AgendaPRO: Lembrete! Você tem ${agendamento.servico.nome} com ${agendamento.colaborador.nome} em ${dataFormatada} no ${agendamento.estabelecimento.nome}.`,
      from: twilioConfig.phoneNumber,
      to: agendamento.cliente.telefone,
    });

    logger.info(`[notificacao.job] SMS enviado para ${agendamento.cliente.telefone}`);
    return true;
  } catch (error) {
    logger.error(`[notificacao.job] Falha SMS ${agendamento.id}`, error);
    return false;
  }
}
