import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const TZ = 'America/Sao_Paulo';

export function agora(): Date {
  return toZonedTime(new Date(), TZ);
}

export function toUTC(dataLocal: Date): Date {
  return fromZonedTime(dataLocal, TZ);
}

export function inicioDoDia(data: Date): Date {
  const zoned = toZonedTime(data, TZ);
  zoned.setHours(0, 0, 0, 0);
  return fromZonedTime(zoned, TZ);
}

export function fimDoDia(data: Date): Date {
  const zoned = toZonedTime(data, TZ);
  zoned.setHours(23, 59, 59, 999);
  return fromZonedTime(zoned, TZ);
}

export function horaParaMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function dentroDoHorarioFuncionamento(
  dataHora: Date,
  duracaoMinutos: number,
  horarioDia: { horaAbertura: string; horaFechamento: string; ativo: boolean } | null
): boolean {
  if (!horarioDia?.ativo) return false;

  const dataZoned = toZonedTime(dataHora, TZ);
  const inicio = horaParaMinutos(horarioDia.horaAbertura);
  const fim = horaParaMinutos(horarioDia.horaFechamento);
  const agendamentoInicio = dataZoned.getHours() * 60 + dataZoned.getMinutes();
  const agendamentoFim = agendamentoInicio + duracaoMinutos;

  return agendamentoInicio >= inicio && agendamentoFim <= fim;
}

export function haConflitoHorario(
  inicioA: Date,
  fimA: Date,
  inicioB: Date,
  fimB: Date
): boolean {
  return inicioA < fimB && fimA > inicioB;
}

export function podeCancelarGratuitamente(
  dataHoraAgendamento: Date,
  agoraDate: Date = new Date()
): boolean {
  const diffMs = new Date(dataHoraAgendamento).getTime() - agoraDate.getTime();
  return diffMs >= 2 * 60 * 60 * 1000;
}

export function gerarSlotsDisponiveis(
  horaAbertura: string,
  horaFechamento: string,
  duracaoServico: number,
  intervalo = 30
): string[] {
  const slots: string[] = [];
  let atual = horaParaMinutos(horaAbertura);
  const fim = horaParaMinutos(horaFechamento);

  while (atual + duracaoServico <= fim) {
    const h = Math.floor(atual / 60);
    const m = atual % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    atual += intervalo;
  }

  return slots;
}
