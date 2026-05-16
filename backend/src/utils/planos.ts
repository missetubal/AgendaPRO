import type { LimitesPlano, PlanoEstabelecimento } from '../types/index.js';

export const LIMITES_PLANO: Record<PlanoEstabelecimento, LimitesPlano> = {
  free: {
    agendamentosPorMes: 50,
    maxColaboradores: 1,
    relatoriosAvancados: false,
  },
  pro: {
    agendamentosPorMes: Infinity,
    maxColaboradores: 5,
    relatoriosAvancados: false,
  },
  premium: {
    agendamentosPorMes: Infinity,
    maxColaboradores: Infinity,
    relatoriosAvancados: true,
  },
};

export function obterLimitesPlano(plano: string): LimitesPlano {
  const planoValido = plano as PlanoEstabelecimento;
  return LIMITES_PLANO[planoValido] ?? LIMITES_PLANO.free;
}
