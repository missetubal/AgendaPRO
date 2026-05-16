import type { Prisma } from '@prisma/client';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middlewares/error.middleware.js';
import { obterLimitesPlano } from '../../utils/planos.js';
import {
  dentroDoHorarioFuncionamento,
  haConflitoHorario,
  podeCancelarGratuitamente,
  gerarSlotsDisponiveis,
  inicioDoDia,
  fimDoDia,
  agora,
} from '../../utils/agendamento.helpers.js';
import type {
  AgendamentoCompleto,
  AgendamentoPorDia,
  AtualizarAgendamentoInput,
  CriarAgendamentoInput,
  FiltrosAgendamento,
  FiltrosDisponibilidade,
  MetodoPagamento,
  ResumoDashboard,
  StatusAgendamento,
  StatusPagamento,
} from '../../types/index.js';
import type { Estabelecimento } from '@prisma/client';

const TZ = 'America/Sao_Paulo';

const agendamentoCompletoInclude = {
  cliente: true,
  colaborador: { select: { id: true, nome: true } },
  servico: true,
  pagamento: true,
} satisfies Prisma.AgendamentoInclude;

type AgendamentoDb = Prisma.AgendamentoGetPayload<{
  include: typeof agendamentoCompletoInclude;
}>;

const TRANSICOES_VALIDAS: Record<StatusAgendamento, StatusAgendamento[]> = {
  pendente: ['confirmado', 'cancelado'],
  confirmado: ['concluido', 'cancelado'],
  cancelado: [],
  concluido: [],
};

function mapParaAgendamentoCompleto(ag: AgendamentoDb): AgendamentoCompleto {
  return {
    id: ag.id,
    dataHora: ag.dataHora,
    status: ag.status as StatusAgendamento,
    observacao: ag.observacao,
    cliente: {
      id: ag.cliente.id,
      nome: ag.cliente.nome,
      telefone: ag.cliente.telefone,
    },
    colaborador: ag.colaborador,
    servico: {
      id: ag.servico.id,
      nome: ag.servico.nome,
      preco: ag.servico.preco,
      duracao: ag.servico.duracao,
    },
    pagamento: ag.pagamento
      ? {
          id: ag.pagamento.id,
          status: ag.pagamento.status as StatusPagamento,
          metodo: ag.pagamento.metodo as MetodoPagamento,
        }
      : null,
  };
}

export async function listar(
  estabelecimentoId: string,
  filtros: FiltrosAgendamento = {}
) {
  const { data, status, colaboradorId } = filtros;

  const where: Prisma.AgendamentoWhereInput = { estabelecimentoId };

  if (status) where.status = status;
  if (colaboradorId) where.colaboradorId = colaboradorId;

  if (data) {
    const dataBase = new Date(`${data}T12:00:00`);
    where.dataHora = {
      gte: inicioDoDia(dataBase),
      lte: fimDoDia(dataBase),
    };
  }

  return prisma.agendamento.findMany({
    where,
    include: {
      cliente: true,
      colaborador: { select: { id: true, nome: true, foto: true } },
      servico: true,
      pagamento: true,
    },
    orderBy: { dataHora: 'asc' },
  });
}

export async function criar(estabelecimentoId: string, dados: CriarAgendamentoInput) {
  const { clienteId, colaboradorId, servicoId, dataHora, observacao, metodoPagamento } =
    dados;

  const estabelecimento = await prisma.estabelecimento.findUnique({
    where: { id: estabelecimentoId },
    include: { horarios: true },
  });

  if (!estabelecimento) {
    throw new AppError('Estabelecimento não encontrado', 404);
  }

  await validarLimiteAgendamentosMensal(estabelecimento);

  const servico = await prisma.servico.findFirst({
    where: { id: servicoId, estabelecimentoId, ativo: true },
  });

  if (!servico) {
    throw new AppError('Serviço não encontrado ou inativo', 404);
  }

  const colaborador = await prisma.colaborador.findFirst({
    where: { id: colaboradorId, estabelecimentoId, ativo: true },
    include: {
      servicosOferecidos: { where: { servicoId } },
    },
  });

  if (!colaborador) {
    throw new AppError('Colaborador não encontrado ou inativo', 404);
  }

  if (colaborador.servicosOferecidos.length === 0) {
    throw new AppError('Colaborador não oferece este serviço', 400);
  }

  const dataAgendamento = new Date(dataHora);
  const diaSemana = toZonedTime(dataAgendamento, TZ).getDay();

  const horarioDia = estabelecimento.horarios.find((h) => h.diaSemana === diaSemana) ?? null;

  if (!dentroDoHorarioFuncionamento(dataAgendamento, servico.duracao, horarioDia)) {
    throw new AppError(
      'Horário fora do expediente do estabelecimento para este dia',
      400
    );
  }

  await validarConflitoAgenda(colaboradorId, dataAgendamento, servico.duracao);

  const cliente = await prisma.cliente.findFirst({
    where: { id: clienteId, estabelecimentoId },
  });

  if (!cliente) {
    throw new AppError('Cliente não encontrado', 404);
  }

  let pagamentoId: string | null = null;

  if (metodoPagamento && metodoPagamento !== 'dinheiro') {
    const pagamento = await prisma.pagamento.create({
      data: {
        valor: servico.preco,
        metodo: metodoPagamento,
        status: 'pendente',
      },
    });
    pagamentoId = pagamento.id;
  }

  return prisma.agendamento.create({
    data: {
      dataHora: dataAgendamento,
      observacao,
      clienteId,
      colaboradorId,
      servicoId,
      estabelecimentoId,
      pagamentoId,
      status: 'pendente',
    },
    include: {
      cliente: true,
      colaborador: { select: { id: true, nome: true } },
      servico: true,
      pagamento: true,
    },
  });
}

async function validarLimiteAgendamentosMensal(
  estabelecimento: Estabelecimento
): Promise<void> {
  const limites = obterLimitesPlano(estabelecimento.plano);

  if (limites.agendamentosPorMes === Infinity) return;

  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const totalMes = await prisma.agendamento.count({
    where: {
      estabelecimentoId: estabelecimento.id,
      createdAt: { gte: inicioMes },
      status: { not: 'cancelado' },
    },
  });

  if (totalMes >= limites.agendamentosPorMes) {
    throw new AppError(
      `Limite de ${limites.agendamentosPorMes} agendamentos/mês do plano ${estabelecimento.plano} atingido`,
      403
    );
  }
}

async function validarConflitoAgenda(
  colaboradorId: string,
  dataHora: Date,
  duracaoMinutos: number
): Promise<void> {
  const inicioNovo = new Date(dataHora);
  const fimNovo = new Date(inicioNovo.getTime() + duracaoMinutos * 60 * 1000);

  const agendamentosExistentes = await prisma.agendamento.findMany({
    where: {
      colaboradorId,
      status: { in: ['pendente', 'confirmado'] },
      dataHora: {
        gte: new Date(inicioNovo.getTime() - 24 * 60 * 60 * 1000),
        lte: new Date(fimNovo.getTime() + 24 * 60 * 60 * 1000),
      },
    },
    include: { servico: true },
  });

  for (const existente of agendamentosExistentes) {
    const inicioExistente = new Date(existente.dataHora);
    const fimExistente = new Date(
      inicioExistente.getTime() + existente.servico.duracao * 60 * 1000
    );

    if (haConflitoHorario(inicioNovo, fimNovo, inicioExistente, fimExistente)) {
      throw new AppError(
        'Conflito de agenda: colaborador já possui compromisso neste horário',
        409
      );
    }
  }
}

export async function atualizar(
  estabelecimentoId: string,
  id: string,
  dados: AtualizarAgendamentoInput
) {
  const agendamento = await prisma.agendamento.findFirst({
    where: { id, estabelecimentoId },
    include: { servico: true },
  });

  if (!agendamento) {
    throw new AppError('Agendamento não encontrado', 404);
  }

  if (dados.dataHora) {
    const estabelecimento = await prisma.estabelecimento.findUnique({
      where: { id: estabelecimentoId },
      include: { horarios: true },
    });

    if (!estabelecimento) {
      throw new AppError('Estabelecimento não encontrado', 404);
    }

    const dataAgendamento = new Date(dados.dataHora);
    const diaSemana = toZonedTime(dataAgendamento, TZ).getDay();
    const horarioDia =
      estabelecimento.horarios.find((h) => h.diaSemana === diaSemana) ?? null;

    if (
      !dentroDoHorarioFuncionamento(
        dataAgendamento,
        agendamento.servico.duracao,
        horarioDia
      )
    ) {
      throw new AppError('Horário fora do expediente', 400);
    }

    await validarConflitoAgenda(
      agendamento.colaboradorId,
      dataAgendamento,
      agendamento.servico.duracao
    );
  }

  return prisma.agendamento.update({
    where: { id },
    data: {
      dataHora: dados.dataHora ? new Date(dados.dataHora) : undefined,
      observacao: dados.observacao,
      colaboradorId: dados.colaboradorId,
      servicoId: dados.servicoId,
    },
    include: {
      cliente: true,
      colaborador: { select: { id: true, nome: true } },
      servico: true,
    },
  });
}

export async function atualizarStatus(
  estabelecimentoId: string,
  id: string,
  novoStatus: StatusAgendamento
): Promise<AgendamentoCompleto> {
  const agendamento = await prisma.agendamento.findFirst({
    where: { id, estabelecimentoId },
    include: { pagamento: true },
  });

  if (!agendamento) {
    throw new AppError('Agendamento não encontrado', 404);
  }

  const statusAtual = agendamento.status as StatusAgendamento;
  const transicoesPermitidas = TRANSICOES_VALIDAS[statusAtual];

  if (!transicoesPermitidas.includes(novoStatus)) {
    throw new AppError(
      `Transição inválida: "${statusAtual}" → "${novoStatus}". ` +
        `Permitido: ${transicoesPermitidas.join(', ') || 'nenhuma'}`,
      400
    );
  }

  if (novoStatus === 'cancelado') {
    if (!podeCancelarGratuitamente(agendamento.dataHora)) {
      throw new AppError(
        'Cancelamento não permitido: prazo de 2h antes do horário já passou',
        400
      );
    }

    if (agendamento.pagamento?.status === 'pago') {
      await prisma.pagamento.update({
        where: { id: agendamento.pagamento.id },
        data: { status: 'reembolsado' },
      });
    }
  }

  const atualizado = await prisma.agendamento.update({
    where: { id },
    data: { status: novoStatus },
    include: agendamentoCompletoInclude,
  });

  return mapParaAgendamentoCompleto(atualizado);
}

export async function buscarDisponibilidade(
  estabelecimentoId: string,
  { colaboradorId, servicoId, data }: FiltrosDisponibilidade
) {
  const servico = await prisma.servico.findFirst({
    where: { id: servicoId, estabelecimentoId, ativo: true },
  });

  if (!servico) {
    throw new AppError('Serviço não encontrado', 404);
  }

  const dataBase = new Date(`${data}T12:00:00`);
  const inicioDia = inicioDoDia(dataBase);
  const fimDia = fimDoDia(dataBase);
  const diaSemana = toZonedTime(dataBase, TZ).getDay();

  const horarioDia = await prisma.horarioFuncionamento.findFirst({
    where: { estabelecimentoId, diaSemana, ativo: true },
  });

  if (!horarioDia) {
    return { slots: [] as string[], mensagem: 'Estabelecimento fechado neste dia' };
  }

  const slotsBase = gerarSlotsDisponiveis(
    horarioDia.horaAbertura,
    horarioDia.horaFechamento,
    servico.duracao
  );

  const agendamentosDia = await prisma.agendamento.findMany({
    where: {
      colaboradorId,
      estabelecimentoId,
      status: { in: ['pendente', 'confirmado'] },
      dataHora: { gte: inicioDia, lte: fimDia },
    },
    include: { servico: true },
  });

  const slotsDisponiveis = slotsBase.filter((slot) => {
    const [h, m] = slot.split(':').map(Number);
    const zoned = toZonedTime(dataBase, TZ);
    zoned.setHours(h, m, 0, 0);
    const inicioSlot = fromZonedTime(zoned, TZ);
    const fimSlot = new Date(inicioSlot.getTime() + servico.duracao * 60 * 1000);

    const ocupado = agendamentosDia.some((ag) => {
      const inicioAg = new Date(ag.dataHora);
      const fimAg = new Date(inicioAg.getTime() + ag.servico.duracao * 60 * 1000);
      return haConflitoHorario(inicioSlot, fimSlot, inicioAg, fimAg);
    });

    if (inicioSlot < agora()) {
      return false;
    }

    return !ocupado;
  });

  return { slots: slotsDisponiveis, duracaoServico: servico.duracao };
}

export async function resumoDashboard(estabelecimentoId: string): Promise<ResumoDashboard> {
  const hojeBase = new Date();
  const hoje = inicioDoDia(hojeBase);
  const fimHoje = fimDoDia(hojeBase);

  const inicioSemana = new Date(hoje);
  inicioSemana.setDate(hoje.getDate() - toZonedTime(hojeBase, TZ).getDay());

  const [agendamentosHoje, agendamentosSemanaRaw, clientesNovos] = await Promise.all([
    prisma.agendamento.findMany({
      where: {
        estabelecimentoId,
        dataHora: { gte: hoje, lte: fimHoje },
        status: { not: 'cancelado' },
      },
      include: {
        servico: true,
        cliente: true,
        colaborador: { select: { id: true, nome: true } },
        pagamento: true,
      },
      orderBy: { dataHora: 'asc' },
    }),
    prisma.agendamento.findMany({
      where: {
        estabelecimentoId,
        dataHora: { gte: inicioSemana },
        status: { not: 'cancelado' },
      },
      select: { dataHora: true },
    }),
    prisma.cliente.count({
      where: {
        estabelecimentoId,
        createdAt: { gte: hoje },
      },
    }),
  ]);

  const receitaDia = agendamentosHoje
    .filter((a) => a.status === 'concluido' || a.status === 'confirmado')
    .reduce((acc, a) => acc + a.servico.preco, 0);

  const colaboradoresAtivos = await prisma.colaborador.count({
    where: { estabelecimentoId, ativo: true },
  });

  const slotsPossiveis = colaboradoresAtivos * 8;
  const taxaOcupacao =
    slotsPossiveis > 0
      ? Math.round((agendamentosHoje.length / slotsPossiveis) * 100)
      : 0;

  const agendamentosPorDia = agendamentosSemanaRaw.reduce<Record<string, number>>(
    (acc, ag) => {
      const dia = toZonedTime(ag.dataHora, TZ).toISOString().split('T')[0];
      acc[dia] = (acc[dia] || 0) + 1;
      return acc;
    },
    {}
  );

  const agendamentosPorDiaArray: AgendamentoPorDia[] = Object.entries(
    agendamentosPorDia
  ).map(([data, total]) => ({ data, total }));

  const proximosAgendamentos: AgendamentoCompleto[] = agendamentosHoje
    .slice(0, 10)
    .map((ag) =>
      mapParaAgendamentoCompleto({
        ...ag,
        colaborador: ag.colaborador,
      } as AgendamentoDb)
    );

  return {
    totalAgendamentosHoje: agendamentosHoje.length,
    receitaDia,
    taxaOcupacao,
    clientesNovos,
    proximosAgendamentos,
    agendamentosPorDia: agendamentosPorDiaArray,
  };
}
