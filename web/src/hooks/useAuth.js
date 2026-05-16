import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuthStore } from '../store/auth.store.js';

export function useAuth() {
  const navigate = useNavigate();
  const { login, logout, isAuthenticated, usuario, estabelecimento } = useAuthStore();

  const fazerLogin = useCallback(
    async (email, senha) => {
      const { data } = await api.post('/auth/login', { email, senha });
      login(data.dados);
      navigate('/dashboard');
    },
    [login, navigate]
  );

  const registrar = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/register', payload);
      login(data.dados);
      navigate('/dashboard');
    },
    [login, navigate]
  );

  const sair = useCallback(async () => {
    const { refreshToken } = useAuthStore.getState();
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } finally {
      logout();
      navigate('/login');
    }
  }, [logout, navigate]);

  return {
    fazerLogin,
    registrar,
    sair,
    isAuthenticated,
    usuario,
    estabelecimento,
  };
}
