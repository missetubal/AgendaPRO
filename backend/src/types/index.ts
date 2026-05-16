import type { Request } from 'express';

export interface UsuarioAutenticado {
  colaboradorId: string;
  estabelecimentoId: string;
  role: 'admin' | 'colaborador';
  email: string;
  nome: string;
}

export interface RequestAutenticado extends Request {
  usuario: UsuarioAutenticado;
}

export type StatusAgendamento =
  | 'pendente'
  | 'confirmado'
  | 'cancelado'
  | 'concluido';

export type MetodoPagamento = 'pix' | 'dinheiro' | 'cartao';

export type StatusPagamento = 'pendente' | 'pago' | 'reembolsado';

export type TipoEstabelecimento = 'barbearia' | 'salao' | 'consultorio';

export type PlanoEstabelecimento = 'free' | 'pro' | 'premium';

export interface LimitesPlano {
  agendamentosPorMes: number;
  maxColaboradores: number;
  relatoriosAvancados: boolean;
}

export interface FiltrosAgendamento {
  data?: string;
  status?: StatusAgendamento;
  colaboradorId?: string;
}

export interface FiltrosDisponibilidade {
  colaboradorId: string;
  servicoId: string;
  data: string;
}

export interface SlotDisponivel {
  hora: string;
  disponivel: boolean;
  motivo?: 'passado' | 'ocupado';
}

export interface ResumoDashboard {
  totalAgendamentosHoje: number;
  receitaDia: number;
  taxaOcupacao: number;
  clientesNovos: number;
  proximosAgendamentos: AgendamentoCompleto[];
  agendamentosPorDia: AgendamentoPorDia[];
}

export interface AgendamentoPorDia {
  data: string;
  total: number;
}

export interface AgendamentoCompleto {
  id: string;
  dataHora: Date;
  status: StatusAgendamento;
  observacao?: string | null;
  cliente: { id: string; nome: string; telefone: string };
  colaborador: { id: string; nome: string };
  servico: { id: string; nome: string; preco: number; duracao: number };
  pagamento?: {
    id: string;
    status: StatusPagamento;
    metodo: MetodoPagamento;
  } | null;
}

export interface CriarAgendamentoInput {
  clienteId: string;
  colaboradorId: string;
  servicoId: string;
  dataHora: string | Date;
  observacao?: string;
  metodoPagamento?: MetodoPagamento;
}

export interface AtualizarAgendamentoInput {
  dataHora?: string | Date;
  observacao?: string;
  colaboradorId?: string;
  servicoId?: string;
}

export interface JwtPayload {
  colaboradorId: string;
  estabelecimentoId: string;
  role: string;
}
