import { obterLimitesPlano, LIMITES_PLANO } from '../../utils/planos.js';

describe('LIMITES_PLANO', () => {
  it('plano free tem limite de 50 agendamentos', () => {
    expect(LIMITES_PLANO.free.agendamentosPorMes).toBe(50);
  });

  it('plano free permite apenas 1 colaborador', () => {
    expect(LIMITES_PLANO.free.maxColaboradores).toBe(1);
  });

  it('plano pro tem agendamentos ilimitados', () => {
    expect(LIMITES_PLANO.pro.agendamentosPorMes).toBe(Infinity);
  });

  it('plano pro permite até 5 colaboradores', () => {
    expect(LIMITES_PLANO.pro.maxColaboradores).toBe(5);
  });

  it('plano premium tem tudo ilimitado', () => {
    expect(LIMITES_PLANO.premium.agendamentosPorMes).toBe(Infinity);
    expect(LIMITES_PLANO.premium.maxColaboradores).toBe(Infinity);
  });

  it('plano premium tem relatórios avançados', () => {
    expect(LIMITES_PLANO.premium.relatoriosAvancados).toBe(true);
  });
});

describe('obterLimitesPlano', () => {
  it('retorna limites corretos para plano válido', () => {
    const limites = obterLimitesPlano('pro');
    expect(limites).toEqual(LIMITES_PLANO.pro);
  });

  it('retorna limites do free para plano desconhecido', () => {
    const limites = obterLimitesPlano('inexistente');
    expect(limites).toEqual(LIMITES_PLANO.free);
  });
});
