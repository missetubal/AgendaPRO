import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store.js';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/agendamentos', label: 'Agenda', icon: '📅' },
  { to: '/colaboradores', label: 'Colaboradores', icon: '👥' },
  { to: '/servicos', label: 'Serviços', icon: '✂️' },
  { to: '/configuracoes', label: 'Configurações', icon: '⚙️' },
];

export default function Sidebar() {
  const estabelecimento = useAuthStore((s) => s.estabelecimento);

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-6">
        <h1 className="text-xl font-bold text-primary-700">AgendaPRO</h1>
        <p className="mt-1 truncate text-sm text-slate-500">
          {estabelecimento?.nome || 'Painel Admin'}
        </p>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
