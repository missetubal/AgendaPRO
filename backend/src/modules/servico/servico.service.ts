import { prisma } from '../../config/database.js';
import { AppError } from '../../middlewares/error.middleware.js';
import type { Servico } from '@prisma/client';

export interface CriarServicoInput {
  nome: string;
  descricao?: string;
  duracao: number;
  preco: number;
}

export interface AtualizarServicoInput {
  nome?: string;
  descricao?: string;
  duracao?: number;
  preco?: number;
  ativo?: boolean;
}

export async function listar(
  estabelecimentoId: string,
  apenasAtivos = false
): Promise<Servico[]> {
  return prisma.servico.findMany({
    where: {
      estabelecimentoId,
      ...(apenasAtivos && { ativo: true }),
    },
    orderBy: { nome: 'asc' },
  });
}

export async function criar(
  estabelecimentoId: string,
  dados: CriarServicoInput
): Promise<Servico> {
  return prisma.servico.create({
    data: {
      nome: dados.nome,
      descricao: dados.descricao,
      duracao: dados.duracao,
      preco: dados.preco,
      estabelecimentoId,
    },
  });
}

export async function atualizar(
  estabelecimentoId: string,
  id: string,
  dados: AtualizarServicoInput
): Promise<Servico> {
  const servico = await prisma.servico.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!servico) {
    throw new AppError('Serviço não encontrado', 404);
  }

  return prisma.servico.update({
    where: { id },
    data: {
      nome: dados.nome,
      descricao: dados.descricao,
      duracao: dados.duracao,
      preco: dados.preco,
      ativo: dados.ativo,
    },
  });
}

export async function desativar(estabelecimentoId: string, id: string): Promise<Servico> {
  const servico = await prisma.servico.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!servico) {
    throw new AppError('Serviço não encontrado', 404);
  }

  return prisma.servico.update({
    where: { id },
    data: { ativo: false },
  });
}
