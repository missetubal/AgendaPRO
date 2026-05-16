import type { Prisma, Cliente } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middlewares/error.middleware.js';

export interface CriarClienteInput {
  nome: string;
  email?: string;
  telefone: string;
}

export interface AtualizarClienteInput {
  nome?: string;
  email?: string;
  telefone?: string;
}

export async function listar(
  estabelecimentoId: string,
  busca?: string
): Promise<Cliente[]> {
  const where: Prisma.ClienteWhereInput = {
    estabelecimentoId,
  };

  if (busca) {
    where.OR = [
      { nome: { contains: busca, mode: 'insensitive' } },
      { telefone: { contains: busca } },
      { email: { contains: busca, mode: 'insensitive' } },
    ];
  }

  return prisma.cliente.findMany({
    where,
    orderBy: { nome: 'asc' },
    take: 50,
  });
}

export async function criar(
  estabelecimentoId: string,
  dados: CriarClienteInput
): Promise<Cliente> {
  return prisma.cliente.create({
    data: {
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
      estabelecimentoId,
    },
  });
}

export async function atualizar(
  estabelecimentoId: string,
  id: string,
  dados: AtualizarClienteInput
): Promise<Cliente> {
  const cliente = await prisma.cliente.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!cliente) {
    throw new AppError('Cliente não encontrado', 404);
  }

  return prisma.cliente.update({
    where: { id },
    data: {
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
    },
  });
}

export async function historico(estabelecimentoId: string, id: string) {
  const cliente = await prisma.cliente.findFirst({
    where: { id, estabelecimentoId },
  });

  if (!cliente) {
    throw new AppError('Cliente não encontrado', 404);
  }

  return prisma.agendamento.findMany({
    where: { clienteId: id },
    include: {
      servico: true,
      colaborador: { select: { id: true, nome: true } },
      pagamento: true,
    },
    orderBy: { dataHora: 'desc' },
  });
}
