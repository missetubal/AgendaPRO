import { useCallback, useState } from 'react';

import api from '../services/api';

import type {
  Agendamento,
  ApiResponse,
  DashboardDados,
  FiltrosAgendamento,
  PagamentoMetodo,
  CriarAgendamentoPayload,
  Slot,
} from '../types/index';

type ErroEstado = string | null;

type DisponibilidadeResponse = {
  slots?: Slot[];
};

export function useAgendamento() {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<ErroEstado>(null);

  const listar = useCallback(
    async (filtros: FiltrosAgendamento = {}): Promise<Agendamento[]> => {
      setCarregando(true);
      setErro(null);
      try {
        const { data } = await api.get<ApiResponse<Agendamento[]>>(
          '/agendamentos',
          {
            params: filtros,
          },
        );
        return data.dados;
      } catch (e) {
        // Mantém comportamento: mensagens vindas de `e.response?.data?.mensagem`.
        const msg =
          (e as { response?: { data?: { mensagem?: string } } })?.response?.data
            ?.mensagem ?? 'Erro ao listar agendamentos';
        setErro(msg);
        throw e;
      } finally {
        setCarregando(false);
      }
    },
    [],
  );

  const criar = useCallback(
    async (payload: CriarAgendamentoPayload): Promise<Agendamento> => {
      setCarregando(true);
      setErro(null);
      try {
        const { data } = await api.post<ApiResponse<Agendamento>>(
          '/agendamentos',
          payload,
        );
        return data.dados;
      } catch (e) {
        const msg =
          (e as { response?: { data?: { mensagem?: string } } })?.response?.data
            ?.mensagem ?? 'Erro ao criar agendamento';
        setErro(msg);
        throw e;
      } finally {
        setCarregando(false);
      }
    },
    [],
  );

  const atualizarStatus = useCallback(
    async (id: string, status: Agendamento['status']): Promise<Agendamento> => {
      const { data } = await api.patch<ApiResponse<Agendamento>>(
        `/agendamentos/${id}/status`,
        { status },
      );
      return data.dados;
    },
    [],
  );

  const buscarDisponibilidade = useCallback(
    async (params: {
      servicoId: string;
      colaboradorId: string;
      data: string;
    }): Promise<DisponibilidadeResponse> => {
      const { data } = await api.get<ApiResponse<DisponibilidadeResponse>>(
        '/agendamentos/disponibilidade',
        { params },
      );
      return data.dados;
    },
    [],
  );

  const buscarDashboard = useCallback(async (): Promise<DashboardDados> => {
    const { data } = await api.get<ApiResponse<DashboardDados>>(
      '/agendamentos/dashboard',
    );
    return data.dados;
  }, []);

  return {
    carregando,
    erro,
    listar,
    criar,
    atualizarStatus,
    buscarDisponibilidade,
    buscarDashboard,
  };
}
