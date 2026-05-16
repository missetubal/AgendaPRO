import { create } from 'zustand';

export const useClienteStore = create((set) => ({
  estabelecimentoId: null,
  estabelecimento: null,
  cliente: null,
  agendamentoAtual: null,

  setEstabelecimento: (estabelecimento) =>
    set({
      estabelecimentoId: estabelecimento?.id,
      estabelecimento,
    }),

  setCliente: (cliente) => set({ cliente }),

  setAgendamentoAtual: (agendamentoAtual) => set({ agendamentoAtual }),

  limparAgendamento: () => set({ agendamentoAtual: null }),
}));
