import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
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
    { name: 'agendapro-auth' }
  )
);
