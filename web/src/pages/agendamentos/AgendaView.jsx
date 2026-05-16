import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import Calendar from '../../components/ui/Calendar.jsx';
import Modal from '../../components/ui/Modal.jsx';
import NovoAgendamento from './NovoAgendamento.jsx';
import { useAgendamento } from '../../hooks/useAgendamento.js';
import Button from '../../components/ui/Button.jsx';

export default function AgendaView() {
  const { listar, atualizarStatus } = useAgendamento();
  const [agendamentos, setAgendamentos] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState(null);
  const [slotSelecionado, setSlotSelecionado] = useState(null);

  async function carregar() {
    const dados = await listar();
    setAgendamentos(dados);
  }

  useEffect(() => {
    carregar().catch(console.error);
  }, []);

  function handleSelecionarSlot({ start }) {
    setSlotSelecionado(start);
    setAgendamentoSelecionado(null);
    setModalAberto(true);
  }

  function handleSelecionarEvento(ag) {
    setAgendamentoSelecionado(ag);
    setSlotSelecionado(null);
    setModalAberto(true);
  }

  async function handleStatus(status) {
    if (!agendamentoSelecionado) return;
    await atualizarStatus(agendamentoSelecionado.id, status);
    setModalAberto(false);
    carregar();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <p className="text-slate-600">Clique em um horário vazio para novo agendamento</p>
        <Button onClick={() => { setAgendamentoSelecionado(null); setSlotSelecionado(new Date()); setModalAberto(true); }}>
          + Novo agendamento
        </Button>
      </div>

      <Calendar
        eventos={agendamentos}
        onSelecionarSlot={handleSelecionarSlot}
        onSelecionarEvento={handleSelecionarEvento}
      />

      <Modal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        titulo={agendamentoSelecionado ? 'Editar agendamento' : 'Novo agendamento'}
        largura="max-w-2xl"
      >
        {agendamentoSelecionado ? (
          <div className="space-y-4">
            <p><strong>Cliente:</strong> {agendamentoSelecionado.cliente?.nome}</p>
            <p><strong>Serviço:</strong> {agendamentoSelecionado.servico?.nome}</p>
            <p><strong>Data:</strong> {format(new Date(agendamentoSelecionado.dataHora), 'dd/MM/yyyy HH:mm')}</p>
            <p><strong>Status:</strong> {agendamentoSelecionado.status}</p>
            <div className="flex gap-2">
              <Button onClick={() => handleStatus('confirmado')}>Confirmar</Button>
              <Button variant="secondary" onClick={() => handleStatus('concluido')}>Concluir</Button>
              <Button variant="danger" onClick={() => handleStatus('cancelado')}>Cancelar</Button>
            </div>
          </div>
        ) : (
          <NovoAgendamento
            dataInicial={slotSelecionado}
            onSucesso={() => { setModalAberto(false); carregar(); }}
            onCancelar={() => setModalAberto(false)}
          />
        )}
      </Modal>
    </div>
  );
}
