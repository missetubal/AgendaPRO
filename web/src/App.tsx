import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store';
import PrivateRoute from './components/layout/PrivateRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import AgendaView from './pages/agendamentos/AgendaView';
import Colaboradores from './pages/colaboradores/Colaboradores';
import Servicos from './pages/servicos/Servicos';
import Configuracoes from './pages/configuracoes/Configuracoes';

function LayoutPrivado() {
  return <PrivateRoute />;
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />

      <Route element={<LayoutPrivado />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/agendamentos" element={<AgendaView />} />
        <Route path="/colaboradores" element={<Colaboradores />} />
        <Route path="/servicos" element={<Servicos />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} />} />
    </Routes>
  );
}
