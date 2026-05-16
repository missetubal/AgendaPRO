import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';

export default function Colaboradores() {
  const [lista, setLista] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    telefone: '',
    servicoIds: [],
  });

  async function carregar() {
    const [col, serv] = await Promise.all([
      api.get('/colaboradores'),
      api.get('/servicos', { params: { ativos: 'true' } }),
    ]);
    setLista(col.data.dados);
    setServicos(serv.data.dados);
  }

  useEffect(() => {
    carregar().catch(console.error);
  }, []);

  async function salvar(e) {
    e.preventDefault();
    const payload = { ...form, servicoIds: form.servicoIds };
    if (editando) {
      await api.put(`/colaboradores/${editando.id}`, payload);
    } else {
      await api.post('/colaboradores', payload);
    }
    setModalAberto(false);
    setEditando(null);
    carregar();
  }

  async function toggleAtivo(col) {
    await api.put(`/colaboradores/${col.id}`, { ativo: !col.ativo });
    carregar();
  }

  function abrirEditar(col) {
    setEditando(col);
    setForm({
      nome: col.nome,
      email: col.email,
      senha: '',
      telefone: col.telefone,
      servicoIds: col.servicos?.map((s) => s.id) || [],
    });
    setModalAberto(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <p className="text-slate-600">Gerencie a equipe e os serviços oferecidos</p>
        <Button onClick={() => { setEditando(null); setForm({ nome: '', email: '', senha: '', telefone: '', servicoIds: [] }); setModalAberto(true); }}>
          + Adicionar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((col) => (
          <div key={col.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-lg font-bold text-primary-700">
                {col.nome.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{col.nome}</h3>
                <p className="text-xs text-slate-500">{col.email}</p>
                <p className="mt-2 text-xs">
                  Serviços: {col.servicos?.map((s) => s.nome).join(', ') || '—'}
                </p>
                <p className="mt-1 text-sm text-primary-600">
                  Ocupação semana: {col.taxaOcupacaoSemana ?? 0}%
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={col.ativo} onChange={() => toggleAtivo(col)} />
                Ativo
              </label>
              <Button variant="ghost" onClick={() => abrirEditar(col)}>Editar</Button>
            </div>
          </div>
        ))}
      </div>

      <Modal aberto={modalAberto} titulo={editando ? 'Editar colaborador' : 'Novo colaborador'} onFechar={() => setModalAberto(false)}>
        <form onSubmit={salvar} className="space-y-4">
          <Input label="Nome" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} required />
          <Input label="E-mail" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
          <Input label="Telefone" value={form.telefone} onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))} required />
          {!editando && (
            <Input label="Senha" type="password" value={form.senha} onChange={(e) => setForm((f) => ({ ...f, senha: e.target.value }))} required />
          )}
          <div>
            <p className="mb-2 text-sm font-medium">Serviços oferecidos</p>
            {servicos.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.servicoIds.includes(s.id)}
                  onChange={(e) => {
                    setForm((f) => ({
                      ...f,
                      servicoIds: e.target.checked
                        ? [...f.servicoIds, s.id]
                        : f.servicoIds.filter((id) => id !== s.id),
                    }));
                  }}
                />
                {s.nome}
              </label>
            ))}
          </div>
          <Button type="submit" className="w-full">Salvar</Button>
        </form>
      </Modal>
    </div>
  );
}
