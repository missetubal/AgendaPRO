import React, { useCallback, useMemo } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, getDay, parse, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import 'react-big-calendar/lib/css/react-big-calendar.css';

import type { Agendamento } from '../../types/index';

const locales = { 'pt-BR': ptBR };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

const CORES_COLABORADOR = [
  '#0ea5e9',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
];

type VisualizacaoPadrao = 'week' | 'day' | 'month';

type EventoResource = Agendamento;

type EventoFormatado = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: EventoResource;
  cor: string;
};

export interface CalendarProps {
  eventos: Agendamento[];
  onSelecionarSlot?: (arg: { start: Date }) => void;
  onSelecionarEvento?: (evento: Agendamento) => void;
  visualizacaoPadrao?: VisualizacaoPadrao;
}

export default function Calendar({
  eventos,
  onSelecionarSlot,
  onSelecionarEvento,
  visualizacaoPadrao = 'week',
}: CalendarProps) {
  const eventosFormatados: EventoFormatado[] = useMemo(
    () =>
      eventos.map((ev, index) => ({
        id: ev.id,
        title: `${ev.cliente?.nome || 'Cliente'} - ${ev.servico?.nome || ''}`,
        start: new Date(ev.dataHora),
        end: new Date(
          new Date(ev.dataHora).getTime() +
            (ev.servico?.duracao || 30) * 60 * 1000,
        ),
        resource: ev,
        cor: CORES_COLABORADOR[index % CORES_COLABORADOR.length] ?? '#0ea5e9',
      })),

    [eventos],
  );

  const eventStyleGetter = useCallback(
    ({ event }: { event: EventoFormatado }) => ({
      style: {
        backgroundColor: event.cor ?? '#0ea5e9',
        borderRadius: '6px',
        border: 'none',
        color: 'white',
      },
    }),
    [],
  );

  const messages = {
    allDay: 'Dia inteiro',
    previous: 'Anterior',
    next: 'Próximo',
    today: 'Hoje',
    month: 'Mês',
    week: 'Semana',
    day: 'Dia',
    agenda: 'Agenda',
    date: 'Data',
    time: 'Hora',
    event: 'Evento',
    noEventsInRange: 'Nenhum agendamento neste período',
  };

  return (
    <div className='h-[600px] rounded-xl border border-slate-200 bg-white p-4'>
      <BigCalendar
        localizer={localizer}
        culture='pt-BR'
        messages={messages}
        events={eventosFormatados}
        defaultView={visualizacaoPadrao}
        views={['month', 'week', 'day']}
        selectable
        onSelectSlot={onSelecionarSlot}
        onSelectEvent={(event) =>
          onSelecionarEvento?.((event as { resource: Agendamento }).resource)
        }
        eventPropGetter={
          // Tipagem do react-big-calendar não é 100% oficial, então fazemos um cast seguro.
          eventStyleGetter as unknown as (arg: { event: unknown }) => {
            style?: React.CSSProperties;
          }
        }
        style={{ height: '100%' }}
      />
    </div>
  );
}
