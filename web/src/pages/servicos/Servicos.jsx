import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';

export default function Servicos() {
  const [lista, setLista] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nome: '', descricao: '', duracao: 30, preco: 0 });

  async function carregar() {
    const { data } = await api.get('/servicos');
    setLista(data.dados);
  }

  useEffect(() => {
    carregar().catch(console.error);
  }, []);

  async function salvar(e) {
    e.preventDefault();
    if (editando) {
      await api.put(`/servicos/${editando.id}`, form);
    } else {
      await api.post('/servicos', form);
    }
    setModalAberto(false);
    carregar();
  }

  async function toggleAtivo(serv) {
    await api.put(`/servicos/${serv.id}`, { ativo: !serv.ativo });
    carregar();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <p className="text-slate-600">Catálogo de serviços do estabelecimento</p>
        <Button onClick={() => { setEditando(null); setForm({ nome: '', descricao: '', duracao: 30, preco: 0 }); setModalAberto(true); }}>
          + Novo serviço
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-4">Nome</th>
              <th className="p-4">Duração</th>
              <th className="p-4">Preço</th>
              <th className="p-4">Status</th>
              <th className="p-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="p-4 font-medium">{s.nome}</td>
                <td className="p-4">{s.duracao} min</td>
                <td className="p-4">R$ {s.preco.toFixed(2)}</td>
                <td className="p-4">
                  <span className={s.ativo ? 'text-green-600' : 'text-slate-400'}>
                    {s.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="p-4">
                  <label className="mr-4 flex items-center gap-2">
                    <input type="checkbox" checked={s.ativo} onChange={() => toggleAtivo(s)} />
                  </label>
                  <button
                    className="text-primary-600 hover:underline"
                    onClick={() => { setEditando(s); setForm(s); setModalAberto(true); }}
                  >
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal aberto={modalAberto} titulo={editando ? 'Editar serviço' : 'Novo serviço'} onFechar={() => setModalAberto(false)}>
        <form onSubmit={salvar} className="space-y-4">
          <Input label="Nome" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} required />
          <Input label="Descrição" value={form.descricao || ''} onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))} />
          <Input label="Duração (min)" type="number" value={form.duracao} onChange={(e) => setForm((f) => ({ ...f, duracao: Number(e.target.value) }))} required />
          <Input label="Preço (R$)" type="number" step="0.01" value={form.preco} onChange={(e) => setForm((f) => ({ ...f, preco: Number(e.target.value) }))} required />
          <Button type="submit" className="w-full">Salvar</Button>
        </form>
      </Modal>
    </div>
  );
}
