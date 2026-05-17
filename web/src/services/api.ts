import axios, {
  AxiosError,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';

import { useAuthStore } from '../store/auth.store';
import type { ApiResponse } from '../types/index';

type RetentivaRetry = {
  _retry?: boolean;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const { accessToken } = useAuthStore.getState();

    if (accessToken) {
      config.headers = config.headers ?? {};
      (config.headers as Record<string, string>).Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
);

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    const responseStatus = axiosError.response?.status;
    const original = (axiosError.config ?? {}) as AxiosRequestConfig &
      RetentivaRetry;

    if (responseStatus === 401 && !original._retry) {
      original._retry = true;

      const { refreshToken, setTokens, logout } = useAuthStore.getState();

      if (refreshToken) {
        try {
          const { data } = await axios.post<
            ApiResponse<{ accessToken: string }>
          >(`${import.meta.env.VITE_API_URL || '/api'}/auth/refresh`, {
            refreshToken,
          });

          // Backend já envia `dados.accessToken` no formato esperado.
          // Para não alterar lógica, continuamos chamando setTokens com refreshToken atual.
          const accessToken = (data.dados as unknown as { accessToken: string })
            .accessToken;
          setTokens(accessToken, refreshToken);

          original.headers = original.headers ?? {};
          (original.headers as Record<string, string>).Authorization =
            `Bearer ${accessToken}`;

          return api(original);
        } catch {
          logout();
        }
      }
    }

    return Promise.reject(error);
  },
);

export default api;
