import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useClienteStore } from '../store/auth.store';
import AgendamentoCard from '../components/AgendamentoCard';

const historicoMock = [
  {
    id: '1',
    status: 'concluido',
    dataHora: new Date(Date.now() - 7 * 86400000).toISOString(),
    servico: { nome: 'Corte masculino' },
    colaborador: { nome: 'João' },
  },
  {
    id: '2',
    status: 'confirmado',
    dataHora: new Date(Date.now() + 2 * 86400000).toISOString(),
    servico: { nome: 'Barba' },
    colaborador: { nome: 'Pedro' },
  },
];

export default function PerfilScreen() {
  const { cliente, setCliente } = useClienteStore();
  const [nome, setNome] = useState(cliente?.nome || '');
  const [telefone, setTelefone] = useState(cliente?.telefone || '');
  const [email, setEmail] = useState(cliente?.email || '');
  const [historico, setHistorico] = useState(historicoMock);

  function salvarDados() {
    setCliente({ nome, telefone, email });
    Alert.alert('Sucesso', 'Dados atualizados');
  }

  function cancelarAgendamento(ag) {
    Alert.alert(
      'Cancelar agendamento',
      'Deseja cancelar este agendamento? Cancelamento gratuito até 2h antes.',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: () => {
            setHistorico((h) =>
              h.map((a) => (a.id === ag.id ? { ...a, status: 'cancelado' } : a))
            );
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-4 pt-4">
        <Text className="text-2xl font-bold text-slate-900">Meu perfil</Text>

        <View className="mt-6 rounded-2xl bg-white p-4">
          <Text className="mb-3 font-semibold">Seus dados</Text>
          <Text className="mb-1 text-sm text-slate-500">Nome</Text>
          <TextInput
            value={nome}
            onChangeText={setNome}
            className="mb-3 rounded-lg border border-slate-200 px-3 py-2"
            placeholder="Seu nome"
          />
          <Text className="mb-1 text-sm text-slate-500">Telefone</Text>
          <TextInput
            value={telefone}
            onChangeText={setTelefone}
            className="mb-3 rounded-lg border border-slate-200 px-3 py-2"
            keyboardType="phone-pad"
            placeholder="(11) 99999-9999"
          />
          <Text className="mb-1 text-sm text-slate-500">E-mail</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            className="mb-3 rounded-lg border border-slate-200 px-3 py-2"
            keyboardType="email-address"
            placeholder="email@exemplo.com"
          />
          <TouchableOpacity
            className="items-center rounded-xl bg-primary-600 py-3"
            onPress={salvarDados}
          >
            <Text className="font-bold text-white">Salvar</Text>
          </TouchableOpacity>
        </View>

        <Text className="mb-3 mt-8 text-lg font-semibold">Histórico de agendamentos</Text>
        {historico.map((ag) => (
          <View key={ag.id}>
            <AgendamentoCard agendamento={ag} />
            {ag.status === 'confirmado' && new Date(ag.dataHora) > new Date() && (
              <TouchableOpacity
                className="-mt-2 mb-4"
                onPress={() => cancelarAgendamento(ag)}
              >
                <Text className="text-center text-sm text-red-600">Cancelar agendamento</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
