import { useState, useCallback } from 'react';
import api from '../services/api.js';

export function useAgendamento() {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const listar = useCallback(async (filtros = {}) => {
    setCarregando(true);
    setErro(null);
    try {
      const { data } = await api.get('/agendamentos', { params: filtros });
      return data.dados;
    } catch (e) {
      setErro(e.response?.data?.mensagem || 'Erro ao listar agendamentos');
      throw e;
    } finally {
      setCarregando(false);
    }
  }, []);

  const criar = useCallback(async (payload) => {
    setCarregando(true);
    try {
      const { data } = await api.post('/agendamentos', payload);
      return data.dados;
    } catch (e) {
      setErro(e.response?.data?.mensagem || 'Erro ao criar agendamento');
      throw e;
    } finally {
      setCarregando(false);
    }
  }, []);

  const atualizarStatus = useCallback(async (id, status) => {
    const { data } = await api.patch(`/agendamentos/${id}/status`, { status });
    return data.dados;
  }, []);

  const buscarDisponibilidade = useCallback(async (params) => {
    const { data } = await api.get('/agendamentos/disponibilidade', { params });
    return data.dados;
  }, []);

  const buscarDashboard = useCallback(async () => {
    const { data } = await api.get('/agendamentos/dashboard');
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
