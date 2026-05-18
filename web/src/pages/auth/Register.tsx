import { useState, FormEvent, ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { EstabelecimentoTipo } from '../../types';

interface RegisterForm {
  nomeEstab: string;
  tipo: EstabelecimentoTipo;
  telefoneEstab: string;
  emailEstab: string;
  endereco: string;
  nomeAdmin: string;
  emailAdmin: string;
  senha: string;
  telefoneAdmin: string;
}

export default function Register() {
  const { registrar } = useAuth();
  const [form, setForm] = useState<RegisterForm>({
    nomeEstab: '',
    tipo: 'barbearia',
    telefoneEstab: '',
    emailEstab: '',
    endereco: '',
    nomeAdmin: '',
    emailAdmin: '',
    senha: '',
    telefoneAdmin: '',
  });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  function atualizar(campo: keyof RegisterForm, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await registrar({
        estabelecimento: {
          nome: form.nomeEstab,
          tipo: form.tipo,
          telefone: form.telefoneEstab,
          email: form.emailEstab,
          endereco: form.endereco,
        },
        admin: {
          nome: form.nomeAdmin,
          email: form.emailAdmin,
          senha: form.senha,
          telefone: form.telefoneAdmin,
        },
      });
    } catch (err: any) {
      setErro(err.response?.data?.mensagem || 'Falha no cadastro');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-primary-700">Cadastrar estabelecimento</h1>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
          <Input
            label="Nome do estabelecimento"
            value={form.nomeEstab}
            onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('nomeEstab', e.target.value)}
            className="sm:col-span-2"
            required
          />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Tipo</label>
            <select
              value={form.tipo}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => atualizar('tipo', e.target.value as EstabelecimentoTipo)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="barbearia">Barbearia</option>
              <option value="salao">Salão de beleza</option>
              <option value="consultorio">Consultório</option>
            </select>
          </div>
          <Input label="Telefone" value={form.telefoneEstab} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('telefoneEstab', e.target.value)} required />
          <Input label="E-mail do estabelecimento" type="email" value={form.emailEstab} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('emailEstab', e.target.value)} required />
          <Input label="Endereço" value={form.endereco} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('endereco', e.target.value)} className="sm:col-span-2" required />

          <hr className="sm:col-span-2" />
          <p className="text-sm font-medium text-slate-700 sm:col-span-2">Administrador</p>

          <Input label="Seu nome" value={form.nomeAdmin} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('nomeAdmin', e.target.value)} required />
          <Input label="Seu telefone" value={form.telefoneAdmin} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('telefoneAdmin', e.target.value)} required />
          <Input label="Seu e-mail" type="email" value={form.emailAdmin} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('emailAdmin', e.target.value)} required />
          <Input label="Senha" type="password" value={form.senha} onChange={(e: ChangeEvent<HTMLInputElement>) => atualizar('senha', e.target.value)} required />

          {erro && <p className="text-sm text-red-600 sm:col-span-2">{erro}</p>}
          <Button type="submit" className="sm:col-span-2" disabled={carregando}>
            {carregando ? 'Cadastrando...' : 'Criar conta'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-primary-600 hover:underline">
            Já tenho conta
          </Link>
        </p>
      </div>
    </div>
  );
}
