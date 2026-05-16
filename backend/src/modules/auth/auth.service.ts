import bcrypt from 'bcryptjs';
import type { Colaborador, Estabelecimento } from '@prisma/client';
import { prisma } from '../../config/database.js';
import {
  gerarAccessToken,
  gerarRefreshToken,
  verificarRefreshToken,
} from '../../config/auth.js';
import { AppError } from '../../middlewares/error.middleware.js';
import type { TipoEstabelecimento } from '../../types/index.js';

const DIAS_SEMANA_PADRAO = [
  { diaSemana: 0, horaAbertura: '09:00', horaFechamento: '13:00', ativo: false },
  { diaSemana: 1, horaAbertura: '08:00', horaFechamento: '18:00', ativo: true },
  { diaSemana: 2, horaAbertura: '08:00', horaFechamento: '18:00', ativo: true },
  { diaSemana: 3, horaAbertura: '08:00', horaFechamento: '18:00', ativo: true },
  { diaSemana: 4, horaAbertura: '08:00', horaFechamento: '18:00', ativo: true },
  { diaSemana: 5, horaAbertura: '08:00', horaFechamento: '18:00', ativo: true },
  { diaSemana: 6, horaAbertura: '08:00', horaFechamento: '14:00', ativo: true },
];

function gerarSlug(nome: string): string {
  return nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface RegisterInput {
  estabelecimento: {
    nome: string;
    tipo: TipoEstabelecimento;
    telefone: string;
    email: string;
    endereco: string;
  };
  admin: {
    nome: string;
    email: string;
    senha: string;
    telefone: string;
  };
}

export async function registrar(dados: RegisterInput) {
  const { estabelecimento, admin } = dados;

  const emailExiste = await prisma.estabelecimento.findUnique({
    where: { email: estabelecimento.email },
  });

  if (emailExiste) {
    throw new AppError('E-mail do estabelecimento já cadastrado', 409);
  }

  const colaboradorExiste = await prisma.colaborador.findUnique({
    where: { email: admin.email },
  });

  if (colaboradorExiste) {
    throw new AppError('E-mail do administrador já cadastrado', 409);
  }

  const senhaHash = await bcrypt.hash(admin.senha, 10);
  const slugBase = gerarSlug(estabelecimento.nome);

  const resultado = await prisma.$transaction(async (tx) => {
    const novoEstabelecimento = await tx.estabelecimento.create({
      data: {
        ...estabelecimento,
        slug: slugBase,
        plano: 'free',
        horarios: {
          create: DIAS_SEMANA_PADRAO,
        },
      },
    });

    const novoAdmin = await tx.colaborador.create({
      data: {
        nome: admin.nome,
        email: admin.email,
        senha: senhaHash,
        telefone: admin.telefone,
        role: 'admin',
        estabelecimentoId: novoEstabelecimento.id,
      },
    });

    return { estabelecimento: novoEstabelecimento, colaborador: novoAdmin };
  });

  const tokens = await criarTokens(resultado.colaborador, resultado.estabelecimento.id);

  return {
    estabelecimento: resultado.estabelecimento,
    colaborador: {
      id: resultado.colaborador.id,
      nome: resultado.colaborador.nome,
      email: resultado.colaborador.email,
      role: resultado.colaborador.role,
    },
    ...tokens,
  };
}

export async function login(email: string, senha: string) {
  const colaborador = await prisma.colaborador.findUnique({
    where: { email },
    include: { estabelecimento: true },
  });

  if (!colaborador || !colaborador.ativo) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const senhaValida = await bcrypt.compare(senha, colaborador.senha);

  if (!senhaValida) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const tokens = await criarTokens(colaborador, colaborador.estabelecimentoId);

  return {
    colaborador: {
      id: colaborador.id,
      nome: colaborador.nome,
      email: colaborador.email,
      role: colaborador.role,
      estabelecimentoId: colaborador.estabelecimentoId,
    },
    estabelecimento: {
      id: colaborador.estabelecimento.id,
      nome: colaborador.estabelecimento.nome,
      plano: colaborador.estabelecimento.plano,
    },
    ...tokens,
  };
}

async function criarTokens(colaborador: Colaborador, estabelecimentoId: string) {
  const payload = {
    colaboradorId: colaborador.id,
    estabelecimentoId,
    role: colaborador.role,
  };

  const accessToken = gerarAccessToken(payload);
  const refreshToken = gerarRefreshToken(payload);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      colaboradorId: colaborador.id,
      estabelecimentoId,
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}

export async function refresh(refreshToken: string) {
  let payload;

  try {
    payload = verificarRefreshToken(refreshToken);
  } catch {
    throw new AppError('Refresh token inválido', 401);
  }

  const tokenSalvo = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });

  if (!tokenSalvo || tokenSalvo.revogado || tokenSalvo.expiresAt < new Date()) {
    throw new AppError('Refresh token revogado ou expirado', 401);
  }

  const colaborador = await prisma.colaborador.findUnique({
    where: { id: payload.colaboradorId },
  });

  if (!colaborador?.ativo) {
    throw new AppError('Usuário inativo', 401);
  }

  const accessToken = gerarAccessToken({
    colaboradorId: colaborador.id,
    estabelecimentoId: colaborador.estabelecimentoId,
    role: colaborador.role,
  });

  return { accessToken };
}

export async function logout(refreshToken: string) {
  if (!refreshToken) {
    throw new AppError('Refresh token não informado', 400);
  }

  await prisma.refreshToken.updateMany({
    where: { token: refreshToken },
    data: { revogado: true },
  });

  return { mensagem: 'Logout realizado com sucesso' };
}
