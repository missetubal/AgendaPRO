import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/auth.store';
import Button from '../ui/Button';

import { useLocation } from 'react-router-dom';

const TITULOS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/agendamentos': 'Agenda',
  '/colaboradores': 'Colaboradores',
  '/servicos': 'Serviços',
  '/configuracoes': 'Configurações',
};

export default function Header() {
  const { pathname } = useLocation();
  const titulo = TITULOS[pathname] || 'Painel';
  const { sair } = useAuth();
  const usuario = useAuthStore((s) => s.usuario);

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
      <h1 className="text-xl font-semibold text-slate-900">{titulo}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-600">{usuario?.nome}</span>
        <Button variant="ghost" onClick={sair}>
          Sair
        </Button>
      </div>
    </header>
  );
}
