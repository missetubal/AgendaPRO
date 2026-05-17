export type EstabelecimentoTipo = 'barbearia' | 'salao' | 'consultorio';
export type Plano = 'free' | 'pro' | 'premium';

export interface Estabelecimento {
  id: string;
  nome: string;
  tipo: EstabelecimentoTipo;
  telefone: string;
  email: string;
  endereco: string;
  logo: string | null;
  plano: Plano;
  slug: string;
  ativo: boolean;
  createdAt: string;
}

export type UsuarioRole = 'admin' | 'colaborador';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: UsuarioRole;
  estabelecimentoId: string;
}

export interface Servico {
  id: string;
  nome: string;
  descricao: string | null;
  duracao: number;
  preco: number;
  ativo: boolean;
  estabelecimentoId: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string | null;
  telefone: string;
  estabelecimentoId: string;
  createdAt: string;
}

export interface Colaborador {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  foto: string | null;
  role: UsuarioRole;
  ativo: boolean;
  servicos?: Servico[];
  taxaOcupacaoSemana?: number;
}

export type AgendamentoStatus =
  | 'pendente'
  | 'confirmado'
  | 'cancelado'
  | 'concluido';

export interface Pagamento {
  id: string;
  valor: number;
  metodo: 'pix' | 'dinheiro' | 'cartao';
  status: 'pendente' | 'pago' | 'reembolsado';
  pixQrCode: string | null;
  pixCopiaECola: string | null;
}

export interface Agendamento {
  id: string;
  dataHora: string;
  status: AgendamentoStatus;
  observacao: string | null;
  clienteId: string;
  colaboradorId: string;
  servicoId: string;
  estabelecimentoId: string;
  pagamentoId: string | null;
  notificadoEm: string | null;
  createdAt: string;
  cliente?: Cliente;
  colaborador?: Pick<Colaborador, 'id' | 'nome'>;
  servico?: Servico;
  pagamento?: Pagamento | null;
}

export interface DashboardDados {
  totalAgendamentosHoje: number;
  receitaDia: number;
  taxaOcupacao: number;
  clientesNovos: number;
  proximosAgendamentos: Agendamento[];
}

export type ApiResponse<T> = {
  sucesso: boolean;
  dados: T;
  mensagem?: string;
};

export interface LoginPayload {
  email: string;
  senha: string;
}

export interface RegisterPayload {
  estabelecimento: {
    nome: string;
    tipo: EstabelecimentoTipo;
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

export type PagamentoMetodo = Pagamento['metodo'];

export type FiltrosAgendamento = Record<string, string>;

export type Slot = string;

export interface CriarAgendamentoPayload {
  clienteId: string;
  servicoId: string;
  colaboradorId: string;
  dataHora: string;
  observacao: string | null;
  metodoPagamento: PagamentoMetodo;
}
