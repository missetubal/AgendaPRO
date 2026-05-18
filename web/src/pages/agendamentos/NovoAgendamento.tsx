import { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import { format } from 'date-fns';
import api from '../../services/api';
import { useAgendamento } from '../../hooks/useAgendamento';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Cliente, Servico, Colaborador, Slot, PagamentoMetodo } from '../../types';

interface NovoAgendamentoProps {
  dataInicial?: Date;
  onSucesso?: () => void;
  onCancelar?: () => void;
}

interface FormState {
  clienteId: string;
  servicoId: string;
  colaboradorId: string;
  data: string;
  hora: string;
  observacao: string;
  metodoPagamento: PagamentoMetodo;
}

export default function NovoAgendamento({ dataInicial, onSucesso, onCancelar }: NovoAgendamentoProps) {
  const { criar, buscarDisponibilidade } = useAgendamento();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [buscaCliente, setBuscaCliente] = useState('');
  const [form, setForm] = useState<FormState>({
    clienteId: '',
    servicoId: '',
    colaboradorId: '',
    data: dataInicial ? format(dataInicial, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    hora: '',
    observacao: '',
    metodoPagamento: 'dinheiro',
  });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/clientes'),
      api.get('/servicos', { params: { ativos: 'true' } }),
      api.get('/colaboradores'),
    ]).then(([c, s, col]) => {
      setClientes(c.data.dados);
      setServicos(s.data.dados);
      setColaboradores(col.data.dados.filter((x: Colaborador) => x.ativo));
    });
  }, []);

  useEffect(() => {
    if (form.servicoId && form.colaboradorId && form.data) {
      buscarDisponibilidade({
        servicoId: form.servicoId,
        colaboradorId: form.colaboradorId,
        data: form.data,
      }).then((r) => setSlots(r.slots || []));
    }
  }, [form.servicoId, form.colaboradorId, form.data, buscarDisponibilidade]);

  const colaboradoresFiltrados = colaboradores.filter((c) =>
    c.servicos?.some((s) => s.id === form.servicoId) ||
    !form.servicoId
  );

  const clientesFiltrados = clientes.filter(
    (c) =>
      !buscaCliente ||
      c.nome.toLowerCase().includes(buscaCliente.toLowerCase()) ||
      c.telefone.includes(buscaCliente)
  );

  async function criarClienteRapido() {
    const { data } = await api.post('/clientes', {
      nome: buscaCliente,
      telefone: buscaCliente.replace(/\D/g, '') || '0000000000',
    });
    setClientes((prev) => [...prev, data.dados]);
    setForm((f) => ({ ...f, clienteId: data.dados.id }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.hora) {
      setErro('Selecione um horário disponível');
      return;
    }
    setCarregando(true);
    setErro('');
    try {
      const dataHora = new Date(`${form.data}T${form.hora}:00`);
      await criar({
        clienteId: form.clienteId,
        servicoId: form.servicoId,
        colaboradorId: form.colaboradorId,
        dataHora: dataHora.toISOString(),
        observacao: form.observacao,
        metodoPagamento: form.metodoPagamento,
      });
      onSucesso?.();
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Erro ao criar');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Buscar cliente (nome/telefone)"
        value={buscaCliente}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setBuscaCliente(e.target.value)}
      />
      <select
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        value={form.clienteId}
        onChange={(e) => setForm((f) => ({ ...f, clienteId: e.target.value }))}
        required
      >
        <option value="">Selecione o cliente</option>
        {clientesFiltrados.map((c) => (
          <option key={c.id} value={c.id}>{c.nome} - {c.telefone}</option>
        ))}
      </select>
      {buscaCliente && !form.clienteId && (
        <Button type="button" variant="secondary" onClick={criarClienteRapido}>
          Criar cliente rápido: {buscaCliente}
        </Button>
      )}

      <select
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        value={form.servicoId}
        onChange={(e) => setForm((f) => ({ ...f, servicoId: e.target.value, colaboradorId: '' }))}
        required
      >
        <option value="">Serviço</option>
        {servicos.map((s) => (
          <option key={s.id} value={s.id}>{s.nome} - R$ {s.preco} ({s.duracao}min)</option>
        ))}
      </select>

      <select
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        value={form.colaboradorId}
        onChange={(e) => setForm((f) => ({ ...f, colaboradorId: e.target.value }))}
        required
        disabled={!form.servicoId}
      >
        <option value="">Colaborador</option>
        {colaboradoresFiltrados.map((c) => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
      </select>

      <Input
        label="Data"
        type="date"
        value={form.data}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, data: e.target.value, hora: '' }))}
        required
      />

      {slots.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Horários disponíveis</p>
          <div className="grid grid-cols-4 gap-2">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setForm((f) => ({ ...f, hora: slot }))}
                className={`rounded-lg border px-2 py-1 text-sm ${
                  form.hora === slot
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      )}

      <select
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        value={form.metodoPagamento}
        onChange={(e) => setForm((f) => ({ ...f, metodoPagamento: e.target.value as PagamentoMetodo }))}
      >
        <option value="dinheiro">Dinheiro</option>
        <option value="pix">PIX</option>
        <option value="cartao">Cartão</option>
      </select>

      <Input
        label="Observação"
        value={form.observacao}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, observacao: e.target.value }))}
      />

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" disabled={carregando}>{carregando ? 'Salvando...' : 'Agendar'}</Button>
      </div>
    </form>
  );
}
