import { View, Text } from 'react-native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const STATUS = {
  pendente: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pendente' },
  confirmado: { bg: 'bg-green-100', text: 'text-green-800', label: 'Confirmado' },
  cancelado: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelado' },
  concluido: { bg: 'bg-slate-100', text: 'text-slate-800', label: 'Concluído' },
};

export default function AgendamentoCard({ agendamento }) {
  const st = STATUS[agendamento.status] || STATUS.pendente;

  return (
    <View className="mb-3 rounded-xl border border-slate-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-semibold text-slate-900">
          {agendamento.servico?.nome || 'Serviço'}
        </Text>
        <View className={`rounded-full px-2 py-1 ${st.bg}`}>
          <Text className={`text-xs font-medium ${st.text}`}>{st.label}</Text>
        </View>
      </View>
      <Text className="mt-1 text-sm text-slate-600">
        {agendamento.colaborador?.nome}
      </Text>
      <Text className="mt-1 text-sm text-primary-600">
        {format(new Date(agendamento.dataHora), "dd 'de' MMMM 'às' HH:mm", {
          locale: ptBR,
        })}
      </Text>
    </View>
  );
}
