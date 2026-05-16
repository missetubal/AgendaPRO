import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useClienteStore } from '../store/auth.store';

export default function ConfirmacaoScreen({ navigation }) {
  const { agendamentoAtual, limparAgendamento } = useClienteStore();
  const [pixAtivo, setPixAtivo] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  if (!agendamentoAtual) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-slate-500">Nenhum agendamento em andamento</Text>
        <TouchableOpacity onPress={() => navigation.navigate('HomeMain')}>
          <Text className="mt-2 text-primary-600">Voltar ao início</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { servico, colaborador, data, hora } = agendamentoAtual;

  async function confirmarAgendamento() {
    setConfirmando(true);
    // Integração com API: POST /api/agendamentos (requer auth do estabelecimento ou endpoint público)
    await new Promise((r) => setTimeout(r, 1000));
    setConfirmando(false);
    setSucesso(true);
  }

  function adicionarGoogleCalendar() {
    const titulo = encodeURIComponent(`Agendamento: ${servico.nome}`);
    const detalhes = encodeURIComponent(`Com ${colaborador.nome}`);
    const inicio = `${data.replace(/-/g, '')}T${hora.replace(':', '')}00`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}&details=${detalhes}&dates=${inicio}/${inicio}`;
    Linking.openURL(url);
  }

  if (sucesso) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white p-6">
        <Text className="text-4xl">✅</Text>
        <Text className="mt-4 text-xl font-bold text-slate-900">Agendamento confirmado!</Text>
        <TouchableOpacity
          className="mt-6 rounded-xl bg-primary-600 px-8 py-3"
          onPress={() => {
            limparAgendamento();
            navigation.navigate('HomeMain');
          }}
        >
          <Text className="font-bold text-white">Voltar ao início</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-4">
        <Text className="text-2xl font-bold text-slate-900">Confirmar agendamento</Text>

        <View className="mt-6 rounded-2xl border border-slate-200 p-5">
          <Text className="text-lg font-semibold">{servico.nome}</Text>
          <Text className="text-primary-600">R$ {servico.preco.toFixed(2)}</Text>
          <Text className="mt-2 text-slate-600">Profissional: {colaborador.nome}</Text>
          <Text className="text-slate-600">Data: {data} às {hora}</Text>
          <Text className="text-slate-600">Duração: {servico.duracao} minutos</Text>
        </View>

        <TouchableOpacity
          className="mt-4 flex-row items-center justify-between rounded-xl border border-slate-200 p-4"
          onPress={() => setPixAtivo(!pixAtivo)}
        >
          <Text className="font-medium">Pagar antecipado via PIX</Text>
          <Text>{pixAtivo ? '✓' : ''}</Text>
        </TouchableOpacity>

        {pixAtivo && (
          <View className="mt-4 items-center rounded-xl bg-slate-50 p-4">
            <Image
              source={{
                uri: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=AgendaPRO-PIX-DEMO',
              }}
              className="h-44 w-44"
            />
            <Text className="mt-2 text-center text-xs text-slate-500">
              QR Code PIX (demo — configure Mercado Pago no backend)
            </Text>
          </View>
        )}

        <TouchableOpacity className="mt-4 py-2" onPress={adicionarGoogleCalendar}>
          <Text className="text-center text-primary-600">+ Adicionar ao Google Calendar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-8 mt-6 items-center rounded-2xl bg-primary-600 py-4"
          onPress={confirmarAgendamento}
          disabled={confirmando}
        >
          {confirmando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-lg font-bold text-white">Confirmar agendamento</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
