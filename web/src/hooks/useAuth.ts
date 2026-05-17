import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../services/api';
import { useAuthStore } from '../store/auth.store';

import type { LoginPayload, RegisterPayload } from '../types/index';

export function useAuth() {
  const navigate = useNavigate();
  const { login, logout, isAuthenticated, usuario, estabelecimento } =
    useAuthStore();

  const fazerLogin = useCallback(
    async (email: string, senha: string): Promise<void> => {
      const payload: LoginPayload = { email, senha };
      const { data } = await api.post('/auth/login', payload);
      // Mantém lógica: backend retorna `dados` com accessToken/refreshToken/colaborador/estabelecimento
      login(data.dados);
      navigate('/dashboard');
    },
    [login, navigate],
  );

  const registrar = useCallback(
    async (payload: RegisterPayload): Promise<void> => {
      const { data } = await api.post('/auth/register', payload);
      login(data.dados);
      navigate('/dashboard');
    },
    [login, navigate],
  );

  const sair = useCallback(async (): Promise<void> => {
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
