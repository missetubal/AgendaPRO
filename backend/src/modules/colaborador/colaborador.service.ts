import bcrypt from 'bcryptjs';
import type { Agendamento } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middlewares/error.middleware.js';
import { obterLimitesPlano } from '../../utils/planos.js';

function inicioSemana(): Date {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

function fimSemana(): Date {
  const d = inicioSemana();
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d;
}

function calcularTaxaOcupacao(agendamentos: Agendamento[]): number {
  const slotsSemana = 40;
  return Math.min(100, Math.round((agendamentos.length / slotsSemana) * 100));
}

export interface CriarColaboradorInput {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
  foto?: string;
  role?: string;
  servicoIds?: string[];
}

export interface AtualizarColaboradorInput {
  nome?: string;
  telefone?: string;
  foto?: string;
  role?: string;
  ativo?: boolean;
  senha?: string;
  servicoIds?: string[];
}

export async function listar(estabelecimentoId: string) {
  const colaboradores = await prisma.colaborador.findMany({
    where: { estabelecimentoId },
    include: {
      servicosOferecidos: { include: { servico: true } },
      agendamentos: {
        where: {
          dataHora: { gte: inicioSemana(), lte: fimSemana() },
          status: { in: ['pendente', 'confirmado', 'concluido'] },
        },
        include: { servico: true },
      },
    },
    orderBy: { nome: 'asc' },
  });

  return colaboradores.map((c) => {
    const { senha: _senha, servicosOferecidos, agendamentos, ...resto } = c;
    return {
      ...resto,
      taxaOcupacaoSemana: calcularTaxaOcupacao(agendamentos),
      servicos: servicosOferecidos.map((cs) => cs.servico),
    };
  });
}

export async function criar(estabelecimentoId: string, dados: CriarColaboradorInput) {
  const estabelecimento = await prisma.estabelecimento.findUnique({
    where: { id: estabelecimentoId },
  });

  if (!estabelecimento) {
    throw new AppError('Estabelecimento não encontrado', 404);
  }

  const limites = obterLimitesPlano(estabelecimento.plano);

  const totalColaboradores = await prisma.colaborador.count({
    where: { estabelecimentoId, ativo: true },
  });

  if (totalColaboradores >= limites.maxColaboradores) {
    throw new AppError(
      `Limite de ${limites.maxColaboradores} colaborador(es) do plano ${estabelecimento.plano}`,
      403
    );
  }

  const emailExiste = await prisma.colaborador.findUnique({
    where: { email: dados.email },
  });

  if (emailExiste) {
    throw new AppError('E-mail já cadastrado', 409);
  }

  const senhaHash = await bcrypt.hash(dados.senha, 10);

  const colaborador = await prisma.colaborador.create({
    data: {
      nome: dados.nome,
      email: dados.email,
      senha: senhaHash,
      telefone: dados.telefone,
      foto: dados.foto,
      role: dados.role || 'colaborador',
      estabelecimentoId,
      servicosOferecidos: dados.servicoIds?.length
        ? {
            create: dados.servicoIds.map((servicoId) => ({ servicoId })),
          }
        : undefined,
    },
    include: {
      servicosOferecidos: { include: { servico: true } },
    },
  });

  const { senha: _s, ...resto } = colaborador;
  return resto;
}

export async function atualizar(
  estabelecimentoId: string,
  id: string,
  dados: AtualizarColaboradorInput
) {
  const colaborador = await prisma.colaborador.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!colaborador) {
    throw new AppError('Colaborador não encontrado', 404);
  }

  const updateData: Parameters<typeof prisma.colaborador.update>[0]['data'] = {
    nome: dados.nome,
    telefone: dados.telefone,
    foto: dados.foto,
    role: dados.role,
    ativo: dados.ativo,
  };

  if (dados.senha) {
    updateData.senha = await bcrypt.hash(dados.senha, 10);
  }

  if (dados.servicoIds) {
    await prisma.colaboradorServico.deleteMany({ where: { colaboradorId: id } });
    await prisma.colaboradorServico.createMany({
      data: dados.servicoIds.map((servicoId) => ({ colaboradorId: id, servicoId })),
    });
  }

  const atualizado = await prisma.colaborador.update({
    where: { id },
    data: updateData,
    include: { servicosOferecidos: { include: { servico: true } } },
  });

  const { senha: _s, ...resto } = atualizado;
  return resto;
}

export async function desativar(estabelecimentoId: string, id: string) {
  const colaborador = await prisma.colaborador.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!colaborador) {
    throw new AppError('Colaborador não encontrado', 404);
  }

  return prisma.colaborador.update({
    where: { id },
    data: { ativo: false },
    select: { id: true, nome: true, ativo: true },
  });
}

export async function agendaPorData(
  estabelecimentoId: string,
  id: string,
  data: string
) {
  const colaborador = await prisma.colaborador.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!colaborador) {
    throw new AppError('Colaborador não encontrado', 404);
  }

  const dataBase = new Date(`${data}T12:00:00`);
  const inicio = new Date(dataBase);
  inicio.setHours(0, 0, 0, 0);
  const fim = new Date(dataBase);
  fim.setHours(23, 59, 59, 999);

  return prisma.agendamento.findMany({
    where: {
      colaboradorId: id,
      dataHora: { gte: inicio, lte: fim },
    },
    include: { cliente: true, servico: true },
    orderBy: { dataHora: 'asc' },
  });
}
