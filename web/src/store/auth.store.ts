import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
  Estabelecimento,
  RegisterPayload,
  LoginPayload,
  Usuario,
} from '../types/index';

type AccessToken = string | null;
type RefreshToken = string | null;

export interface AuthState {
  accessToken: AccessToken;
  refreshToken: RefreshToken;
  usuario: Usuario | null;
  estabelecimento: Estabelecimento | null;
  isAuthenticated: boolean;

  login: (dados: {
    accessToken: string;
    refreshToken: string;
    colaborador: Usuario;
    estabelecimento: Estabelecimento;
  }) => void;

  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      usuario: null,
      estabelecimento: null,
      isAuthenticated: false,

      login: (dados) =>
        set({
          accessToken: dados.accessToken,
          refreshToken: dados.refreshToken,
          usuario: dados.colaborador,
          estabelecimento: dados.estabelecimento,
          isAuthenticated: true,
        }),

      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken, isAuthenticated: true }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          usuario: null,
          estabelecimento: null,
          isAuthenticated: false,
        }),
    }),
    { name: 'agendapro-auth' },
  ),
);
