import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { useClienteStore } from '../store/auth.store';
import ServicoCard from '../components/ServicoCard';

const servicosMock = [
  { id: '1', nome: 'Corte masculino', duracao: 30, preco: 45 },
  { id: '2', nome: 'Barba', duracao: 20, preco: 30 },
  { id: '3', nome: 'Corte + Barba', duracao: 50, preco: 70 },
];

const colaboradoresMock = [
  { id: '1', nome: 'João Silva', foto: null, disponivel: true },
  { id: '2', nome: 'Pedro Santos', foto: null, disponivel: true },
];

const slotsMock = ['09:00', '09:30', '10:00', '11:00', '14:00', '15:30', '16:00'];

export default function AgendamentoScreen({ navigation, route }) {
  const { setAgendamentoAtual } = useClienteStore();
  const [servicoId, setServicoId] = useState(route.params?.servicoId || '');
  const [colaboradorId, setColaboradorId] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('');

  const servico = servicosMock.find((s) => s.id === servicoId);
  const colaborador = colaboradoresMock.find((c) => c.id === colaboradorId);

  function confirmarResumo() {
    if (!servicoId || !colaboradorId || !data || !hora) return;

    setAgendamentoAtual({
      servico,
      colaborador,
      data,
      hora,
      dataHora: `${data}T${hora}:00`,
    });
    navigation.navigate('Confirmacao');
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-4">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mb-4">
          <Text className="text-primary-600">← Voltar</Text>
        </TouchableOpacity>

        <Text className="mb-2 text-lg font-bold">1. Escolha o serviço</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
          {servicosMock.map((s) => (
            <ServicoCard
              key={s.id}
              servico={s}
              selecionado={servicoId === s.id}
              onPress={() => setServicoId(s.id)}
            />
          ))}
        </ScrollView>

        {servicoId && (
          <>
            <Text className="mb-2 text-lg font-bold">2. Escolha o profissional</Text>
            <View className="mb-6 space-y-2">
              {colaboradoresMock.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setColaboradorId(c.id)}
                  className={`mb-2 flex-row items-center rounded-xl border p-4 ${
                    colaboradorId === c.id ? 'border-primary-600 bg-primary-50' : 'border-slate-200'
                  }`}
                >
                  <View className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-slate-200">
                    <Text className="font-bold">{c.nome.charAt(0)}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold">{c.nome}</Text>
                    <Text className="text-xs text-green-600">Disponível hoje</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {colaboradorId && (
          <>
            <Text className="mb-2 text-lg font-bold">3. Escolha a data</Text>
            <Calendar
              onDayPress={(day) => setData(day.dateString)}
              markedDates={
                data ? { [data]: { selected: true, selectedColor: '#0284c7' } } : {}
              }
              minDate={new Date().toISOString().split('T')[0]}
              theme={{
                todayTextColor: '#0284c7',
                arrowColor: '#0284c7',
              }}
            />
          </>
        )}

        {data && (
          <>
            <Text className="mb-2 mt-4 text-lg font-bold">4. Horário disponível</Text>
            <View className="mb-6 flex-row flex-wrap gap-2">
              {slotsMock.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  onPress={() => setHora(slot)}
                  className={`rounded-lg border px-4 py-2 ${
                    hora === slot ? 'border-primary-600 bg-primary-50' : 'border-slate-200'
                  }`}
                >
                  <Text className={hora === slot ? 'text-primary-700 font-medium' : ''}>{slot}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {servico && colaborador && data && hora && (
          <View className="mb-8 rounded-xl bg-slate-50 p-4">
            <Text className="font-bold text-slate-900">Resumo</Text>
            <Text className="mt-2 text-slate-600">{servico.nome} · R$ {servico.preco.toFixed(2)}</Text>
            <Text className="text-slate-600">{colaborador.nome}</Text>
            <Text className="text-slate-600">{data} às {hora}</Text>
            <TouchableOpacity
              className="mt-4 items-center rounded-xl bg-primary-600 py-3"
              onPress={confirmarResumo}
            >
              <Text className="font-bold text-white">Continuar</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
