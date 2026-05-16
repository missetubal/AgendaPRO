import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../services/api';
import { useClienteStore } from '../store/auth.store';
import ServicoCard from '../components/ServicoCard';

// ID do estabelecimento demo — em produção viria de deep link ou busca
const ESTABELECIMENTO_DEMO = process.env.EXPO_PUBLIC_ESTABELECIMENTO_ID;

export default function HomeScreen({ navigation }) {
  const { estabelecimento, setEstabelecimento, cliente } = useClienteStore();
  const [servicos, setServicos] = useState([]);
  const [proximoAgendamento, setProximoAgendamento] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      // Em produção: endpoint público do estabelecimento por slug
      if (estabelecimento) {
        const [servRes] = await Promise.all([
          api.get('/servicos', {
            params: { ativos: 'true' },
            headers: { Authorization: `Bearer ${global.accessToken || ''}` },
          }).catch(() => ({ data: { dados: servicosMock } })),
        ]);
        setServicos(servRes.data?.dados || servicosMock);
      } else {
        setEstabelecimento(estabelecimentoMock);
        setServicos(servicosMock);
      }

      setProximoAgendamento({
        servico: { nome: 'Corte masculino' },
        colaborador: { nome: 'João' },
        dataHora: new Date(Date.now() + 86400000).toISOString(),
        status: 'confirmado',
      });
    } finally {
      setCarregando(false);
    }
  }

  if (carregando) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  const nomeEstab = estabelecimento?.nome || 'Barbearia Demo';

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-4">
        <View className="mt-4 flex-row items-center gap-4">
          {estabelecimento?.logo ? (
            <Image source={{ uri: estabelecimento.logo }} className="h-14 w-14 rounded-full" />
          ) : (
            <View className="h-14 w-14 items-center justify-center rounded-full bg-primary-500">
              <Text className="text-xl font-bold text-white">{nomeEstab.charAt(0)}</Text>
            </View>
          )}
          <View>
            <Text className="text-2xl font-bold text-slate-900">{nomeEstab}</Text>
            <Text className="text-slate-500">Agende seu horário</Text>
          </View>
        </View>

        {proximoAgendamento && (
          <View className="mt-6 rounded-2xl bg-primary-600 p-5">
            <Text className="text-sm text-primary-100">Próximo agendamento</Text>
            <Text className="mt-1 text-lg font-bold text-white">
              {proximoAgendamento.servico?.nome}
            </Text>
            <Text className="text-primary-100">
              {proximoAgendamento.colaborador?.nome} ·{' '}
              {new Date(proximoAgendamento.dataHora).toLocaleString('pt-BR')}
            </Text>
          </View>
        )}

        <Text className="mb-3 mt-8 text-lg font-semibold text-slate-900">Serviços</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {servicos.map((s) => (
            <ServicoCard key={s.id} servico={s} onPress={() => navigation.navigate('Agendamento', { servicoId: s.id })} />
          ))}
        </ScrollView>

        <TouchableOpacity
          className="mb-8 mt-8 items-center rounded-2xl bg-primary-600 py-4"
          onPress={() => navigation.navigate('Agendamento')}
        >
          <Text className="text-lg font-bold text-white">Agendar Agora</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const estabelecimentoMock = {
  id: 'demo',
  nome: 'Barbearia AgendaPRO',
  logo: null,
};

const servicosMock = [
  { id: '1', nome: 'Corte masculino', duracao: 30, preco: 45 },
  { id: '2', nome: 'Barba', duracao: 20, preco: 30 },
  { id: '3', nome: 'Corte + Barba', duracao: 50, preco: 70 },
];
