import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import { useAuthStore } from '../../store/auth.store.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export default function Configuracoes() {
  const estabelecimento = useAuthStore((s) => s.estabelecimento);
  const [dados, setDados] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (!estabelecimento?.id) return;
    Promise.all([
      api.get(`/estabelecimento/${estabelecimento.id}`),
      api.get(`/estabelecimento/${estabelecimento.id}/horarios`),
    ]).then(([est, hor]) => {
      setDados(est.data.dados);
      setHorarios(hor.data.dados);
    });
  }, [estabelecimento?.id]);

  async function salvarDados(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      await api.put(`/estabelecimento/${estabelecimento.id}`, dados);
      setMensagem('Dados salvos com sucesso');
    } finally {
      setSalvando(false);
    }
  }

  async function salvarHorarios() {
    setSalvando(true);
    try {
      await api.put(`/estabelecimento/${estabelecimento.id}/horarios`, { horarios });
      setMensagem('Horários atualizados');
    } finally {
      setSalvando(false);
    }
  }

  if (!dados) return <p className="text-slate-500">Carregando...</p>;

  return (
    <div className="max-w-3xl space-y-8">
      {mensagem && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{mensagem}</p>}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Dados gerais</h2>
        <form onSubmit={salvarDados} className="space-y-4">
          <Input label="Nome" value={dados.nome} onChange={(e) => setDados((d) => ({ ...d, nome: e.target.value }))} />
          <Input label="Telefone" value={dados.telefone} onChange={(e) => setDados((d) => ({ ...d, telefone: e.target.value }))} />
          <Input label="Endereço" value={dados.endereco} onChange={(e) => setDados((d) => ({ ...d, endereco: e.target.value }))} />
          <Input label="URL do logo" value={dados.logo || ''} onChange={(e) => setDados((d) => ({ ...d, logo: e.target.value }))} />
          <Button type="submit" disabled={salvando}>Salvar dados</Button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Horários de funcionamento</h2>
        <div className="space-y-3">
          {horarios.map((h, i) => (
            <div key={h.id || h.diaSemana} className="grid grid-cols-4 items-center gap-2 text-sm">
              <span>{DIAS[h.diaSemana]}</span>
              <input
                type="time"
                value={h.horaAbertura}
                onChange={(e) => {
                  const novo = [...horarios];
                  novo[i] = { ...h, horaAbertura: e.target.value };
                  setHorarios(novo);
                }}
                className="rounded border px-2 py-1"
              />
              <input
                type="time"
                value={h.horaFechamento}
                onChange={(e) => {
                  const novo = [...horarios];
                  novo[i] = { ...h, horaFechamento: e.target.value };
                  setHorarios(novo);
                }}
                className="rounded border px-2 py-1"
              />
              <label className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={h.ativo}
                  onChange={(e) => {
                    const novo = [...horarios];
                    novo[i] = { ...h, ativo: e.target.checked };
                    setHorarios(novo);
                  }}
                />
                Aberto
              </label>
            </div>
          ))}
        </div>
        <Button className="mt-4" onClick={salvarHorarios} disabled={salvando}>
          Salvar horários
        </Button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Integrações</h2>
        <p className="text-sm text-slate-600">
          Configure Twilio e Mercado Pago nas variáveis de ambiente do servidor (.env).
        </p>
        <ul className="mt-2 list-inside list-disc text-sm text-slate-500">
          <li>Twilio: SMS de lembrete automático</li>
          <li>Mercado Pago: pagamentos PIX</li>
          <li>AWS S3 / Cloudinary: upload de imagens</li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-2 text-lg font-semibold">Plano atual</h2>
        <p className="text-2xl font-bold capitalize text-primary-600">{dados.plano}</p>
        <p className="mt-2 text-sm text-slate-500">
          free: 50 agendamentos/mês, 1 colaborador · pro: ilimitado, 5 colaboradores · premium: ilimitado + relatórios
        </p>
      </section>
    </div>
  );
}
