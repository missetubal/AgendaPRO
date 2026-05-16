import { prisma } from '../../config/database.js';
import { AppError } from '../../middlewares/error.middleware.js';
import type { Estabelecimento, HorarioFuncionamento } from '@prisma/client';
import type { PlanoEstabelecimento, TipoEstabelecimento } from '../../types/index.js';

export interface AtualizarEstabelecimentoInput {
  nome?: string;
  tipo?: TipoEstabelecimento;
  telefone?: string;
  endereco?: string;
  logo?: string;
  plano?: PlanoEstabelecimento;
}

export interface HorarioInput {
  id?: string;
  diaSemana: number;
  horaAbertura: string;
  horaFechamento: string;
  ativo?: boolean;
}

export async function buscarPorId(
  estabelecimentoId: string,
  id: string
): Promise<Estabelecimento & { horarios: HorarioFuncionamento[] }> {
  if (estabelecimentoId !== id) {
    throw new AppError('Acesso negado a este estabelecimento', 403);
  }

  const estabelecimento = await prisma.estabelecimento.findUnique({
    where: { id },
    include: { horarios: { orderBy: { diaSemana: 'asc' } } },
  });

  if (!estabelecimento) {
    throw new AppError('Estabelecimento não encontrado', 404);
  }

  return estabelecimento;
}

export async function atualizar(
  estabelecimentoId: string,
  id: string,
  dados: AtualizarEstabelecimentoInput
): Promise<Estabelecimento> {
  if (estabelecimentoId !== id) {
    throw new AppError('Acesso negado', 403);
  }

  return prisma.estabelecimento.update({
    where: { id },
    data: {
      nome: dados.nome,
      tipo: dados.tipo,
      telefone: dados.telefone,
      endereco: dados.endereco,
      logo: dados.logo,
      plano: dados.plano,
    },
  });
}

export async function listarHorarios(
  estabelecimentoId: string,
  id: string
): Promise<HorarioFuncionamento[]> {
  if (estabelecimentoId !== id) {
    throw new AppError('Acesso negado', 403);
  }

  return prisma.horarioFuncionamento.findMany({
    where: { estabelecimentoId: id },
    orderBy: { diaSemana: 'asc' },
  });
}

export async function atualizarHorarios(
  estabelecimentoId: string,
  id: string,
  horarios: HorarioInput[]
): Promise<HorarioFuncionamento[]> {
  if (estabelecimentoId !== id) {
    throw new AppError('Acesso negado', 403);
  }

  for (const h of horarios) {
    await prisma.horarioFuncionamento.updateMany({
      where: { estabelecimentoId: id, diaSemana: h.diaSemana },
      data: {
        horaAbertura: h.horaAbertura,
        horaFechamento: h.horaFechamento,
        ativo: h.ativo ?? true,
      },
    });
  }

  return listarHorarios(estabelecimentoId, id);
}
