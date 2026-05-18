import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAgendamento } from '../../hooks/useAgendamento';
import { DashboardDados } from '@/types';

const STATUS_CORES = {
  pendente: 'bg-yellow-100 text-yellow-800',
  confirmado: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
  concluido: 'bg-slate-100 text-slate-800',
};

export default function Dashboard() {
  const { buscarDashboard } = useAgendamento();
  const [dados, setDados] = useState<DashboardDados | null>(null);

  useEffect(() => {
    buscarDashboard().then(setDados).catch(console.error);
  }, [buscarDashboard]);

  if (!dados) {
    return <p className="text-slate-500">Carregando dashboard...</p>;
  }

  const graficoSemana = [
    { dia: 'Dom', total: 2 },
    { dia: 'Seg', total: 8 },
    { dia: 'Ter', total: 12 },
    { dia: 'Qua', total: 10 },
    { dia: 'Qui', total: 14 },
    { dia: 'Sex', total: 16 },
    { dia: 'Sáb', total: 6 },
  ];

  const cards = [
    { titulo: 'Agendamentos hoje', valor: dados.totalAgendamentosHoje, icone: '📅' },
    { titulo: 'Receita do dia', valor: `R$ ${dados.receitaDia.toFixed(2)}`, icone: '💰' },
    { titulo: 'Taxa de ocupação', valor: `${dados.taxaOcupacao}%`, icone: '📈' },
    { titulo: 'Clientes novos', valor: dados.clientesNovos, icone: '👤' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.titulo} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{card.titulo}</p>
              <span className="text-2xl">{card.icone}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{card.valor}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 font-semibold">Agendamentos por semana</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={graficoSemana}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 font-semibold">Próximos agendamentos de hoje</h2>
          <ul className="space-y-3">
            {dados.proximosAgendamentos?.length === 0 && (
              <li className="text-sm text-slate-500">Nenhum agendamento para hoje</li>
            )}
            {dados.proximosAgendamentos?.map((ag) => (
              <li
                key={ag.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
              >
                <div>
                  <p className="font-medium">{ag.cliente?.nome}</p>
                  <p className="text-xs text-slate-500">
                    {ag.servico?.nome} · {ag.colaborador?.nome}
                  </p>
                  <p className="text-xs text-slate-400">
                    {format(new Date(ag.dataHora), "HH:mm", { locale: ptBR })}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_CORES[ag.status]}`}
                >
                  {ag.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
