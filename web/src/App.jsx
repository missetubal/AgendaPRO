import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store.js';
import PrivateRoute from './components/layout/PrivateRoute.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import AgendaView from './pages/agendamentos/AgendaView.jsx';
import Colaboradores from './pages/colaboradores/Colaboradores.jsx';
import Servicos from './pages/servicos/Servicos.jsx';
import Configuracoes from './pages/configuracoes/Configuracoes.jsx';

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
