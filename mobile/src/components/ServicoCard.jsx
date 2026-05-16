import { View, Text, TouchableOpacity } from 'react-native';

export default function ServicoCard({ servico, selecionado, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`mr-3 w-40 rounded-xl border p-4 ${
        selecionado ? 'border-primary-600 bg-primary-50' : 'border-slate-200 bg-white'
      }`}
    >
      <Text className="font-semibold text-slate-900">{servico.nome}</Text>
      <Text className="mt-1 text-sm text-slate-500">{servico.duracao} min</Text>
      <Text className="mt-2 font-bold text-primary-600">
        R$ {servico.preco?.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );
}
