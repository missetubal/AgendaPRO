import {
  horaParaMinutos,
  dentroDoHorarioFuncionamento,
  haConflitoHorario,
  podeCancelarGratuitamente,
  gerarSlotsDisponiveis,
} from '../../utils/agendamento.helpers.js';

describe('horaParaMinutos', () => {
  it('converte 08:00 para 480', () => {
    expect(horaParaMinutos('08:00')).toBe(480);
  });

  it('converte 18:30 para 1110', () => {
    expect(horaParaMinutos('18:30')).toBe(1110);
  });

  it('converte 00:00 para 0', () => {
    expect(horaParaMinutos('00:00')).toBe(0);
  });
});

describe('dentroDoHorarioFuncionamento', () => {
  const horario = { horaAbertura: '08:00', horaFechamento: '18:00', ativo: true };

  it('aceita agendamento dentro do horário', () => {
    const data = new Date('2026-06-10T10:00:00-03:00');
    expect(dentroDoHorarioFuncionamento(data, 60, horario)).toBe(true);
  });

  it('rejeita agendamento antes da abertura', () => {
    const data = new Date('2026-06-10T07:30:00-03:00');
    expect(dentroDoHorarioFuncionamento(data, 60, horario)).toBe(false);
  });

  it('rejeita agendamento que termina após o fechamento', () => {
    const data = new Date('2026-06-10T17:30:00-03:00');
    expect(dentroDoHorarioFuncionamento(data, 60, horario)).toBe(false);
  });

  it('rejeita quando horario.ativo = false', () => {
    const data = new Date('2026-06-10T10:00:00-03:00');
    expect(dentroDoHorarioFuncionamento(data, 60, { ...horario, ativo: false })).toBe(
      false
    );
  });

  it('rejeita quando horarioDia é null', () => {
    const data = new Date('2026-06-10T10:00:00-03:00');
    expect(dentroDoHorarioFuncionamento(data, 60, null)).toBe(false);
  });
});

describe('haConflitoHorario', () => {
  it('detecta sobreposição parcial no início', () => {
    const inicioA = new Date('2026-06-10T09:30:00');
    const fimA = new Date('2026-06-10T10:30:00');
    const inicioB = new Date('2026-06-10T09:00:00');
    const fimB = new Date('2026-06-10T10:00:00');
    expect(haConflitoHorario(inicioA, fimA, inicioB, fimB)).toBe(true);
  });

  it('não detecta conflito quando horários são adjacentes', () => {
    const inicioA = new Date('2026-06-10T10:00:00');
    const fimA = new Date('2026-06-10T11:00:00');
    const inicioB = new Date('2026-06-10T09:00:00');
    const fimB = new Date('2026-06-10T10:00:00');
    expect(haConflitoHorario(inicioA, fimA, inicioB, fimB)).toBe(false);
  });

  it('detecta sobreposição total', () => {
    const inicioA = new Date('2026-06-10T09:00:00');
    const fimA = new Date('2026-06-10T11:00:00');
    const inicioB = new Date('2026-06-10T09:30:00');
    const fimB = new Date('2026-06-10T10:30:00');
    expect(haConflitoHorario(inicioA, fimA, inicioB, fimB)).toBe(true);
  });
});

describe('podeCancelarGratuitamente', () => {
  it('permite cancelamento com mais de 2h de antecedência', () => {
    const futuro = new Date(Date.now() + 3 * 60 * 60 * 1000);
    expect(podeCancelarGratuitamente(futuro)).toBe(true);
  });

  it('bloqueia cancelamento com menos de 2h', () => {
    const proximo = new Date(Date.now() + 1 * 60 * 60 * 1000);
    expect(podeCancelarGratuitamente(proximo)).toBe(false);
  });

  it('bloqueia cancelamento no exato limite de 2h (boundary test)', () => {
    const limite = new Date(Date.now() + 2 * 60 * 60 * 1000 - 1000);
    expect(podeCancelarGratuitamente(limite)).toBe(false);
  });
});

describe('gerarSlotsDisponiveis', () => {
  it('gera slots corretos para 08:00-10:00 com serviço de 60min', () => {
    const slots = gerarSlotsDisponiveis('08:00', '10:00', 60);
    expect(slots).toEqual(['08:00', '08:30', '09:00']);
  });

  it('não gera slot quando duração não cabe no horário', () => {
    const slots = gerarSlotsDisponiveis('08:00', '08:30', 60);
    expect(slots).toHaveLength(0);
  });

  it('respeita intervalo customizado de 15 minutos', () => {
    const slots = gerarSlotsDisponiveis('08:00', '09:00', 30, 15);
    expect(slots).toEqual(['08:00', '08:15', '08:30']);
  });
});
