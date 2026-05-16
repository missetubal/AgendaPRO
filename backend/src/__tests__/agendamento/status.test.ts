import '../mocks/prisma.mock.js';
import { prismaMock } from '../mocks/prisma.mock.js';
import { atualizarStatus } from '../../modules/agendamento/agendamento.service.js';

const mockAgendamentoBase = {
  id: 'ag-1',
  dataHora: new Date(Date.now() + 5 * 60 * 60 * 1000),
  estabelecimentoId: 'est-1',
  clienteId: 'cli-1',
  colaboradorId: 'col-1',
  servicoId: 'srv-1',
  pagamentoId: null,
  observacao: null,
  notificadoEm: null,
  createdAt: new Date(),
  pagamento: null,
};

const includeCompleto = {
  id: 'ag-1',
  dataHora: mockAgendamentoBase.dataHora,
  status: 'confirmado',
  observacao: null,
  clienteId: 'cli-1',
  colaboradorId: 'col-1',
  servicoId: 'srv-1',
  estabelecimentoId: 'est-1',
  pagamentoId: null,
  notificadoEm: null,
  createdAt: new Date(),
  cliente: { id: 'cli-1', nome: 'Cliente', telefone: '11999999999', email: null, estabelecimentoId: 'est-1', createdAt: new Date() },
  colaborador: { id: 'col-1', nome: 'João' },
  servico: { id: 'srv-1', nome: 'Corte', preco: 50, duracao: 30, descricao: null, ativo: true, estabelecimentoId: 'est-1' },
  pagamento: null,
};

describe('atualizarStatus', () => {
  it('confirma agendamento pendente', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'pendente',
    });
    prismaMock.agendamento.update.mockResolvedValue({
      ...includeCompleto,
      status: 'confirmado',
    });

    await atualizarStatus('est-1', 'ag-1', 'confirmado');

    expect(prismaMock.agendamento.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'confirmado' } })
    );
  });

  it('bloqueia transição inválida concluido → confirmado', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'concluido',
    });

    await expect(atualizarStatus('est-1', 'ag-1', 'confirmado')).rejects.toThrow(
      'Transição inválida'
    );
  });

  it('bloqueia transição inválida cancelado → pendente', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'cancelado',
    });

    await expect(atualizarStatus('est-1', 'ag-1', 'pendente')).rejects.toThrow(
      'Transição inválida'
    );
  });

  it('cancela agendamento com mais de 2h de antecedência', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'confirmado',
      dataHora: new Date(Date.now() + 5 * 60 * 60 * 1000),
    });
    prismaMock.agendamento.update.mockResolvedValue({
      ...includeCompleto,
      status: 'cancelado',
    });

    await expect(atualizarStatus('est-1', 'ag-1', 'cancelado')).resolves.not.toThrow();
  });

  it('bloqueia cancelamento com menos de 2h', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'confirmado',
      dataHora: new Date(Date.now() + 30 * 60 * 1000),
    });

    await expect(atualizarStatus('est-1', 'ag-1', 'cancelado')).rejects.toThrow(
      'Cancelamento não permitido'
    );
  });

  it('marca pagamento PIX como reembolsado ao cancelar', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue({
      ...mockAgendamentoBase,
      status: 'confirmado',
      dataHora: new Date(Date.now() + 5 * 60 * 60 * 1000),
      pagamento: {
        id: 'pag-1',
        status: 'pago',
        valor: 50,
        metodo: 'pix',
        pixQrCode: null,
        pixCopiaECola: null,
        mercadoPagoId: null,
        createdAt: new Date(),
      },
    } as never);
    prismaMock.pagamento.update.mockResolvedValue({
      id: 'pag-1',
      status: 'reembolsado',
      valor: 50,
      metodo: 'pix',
      pixQrCode: null,
      pixCopiaECola: null,
      mercadoPagoId: null,
      createdAt: new Date(),
    });
    prismaMock.agendamento.update.mockResolvedValue({
      ...includeCompleto,
      status: 'cancelado',
      pagamento: {
        id: 'pag-1',
        status: 'reembolsado',
        metodo: 'pix',
      },
    } as never);

    await atualizarStatus('est-1', 'ag-1', 'cancelado');

    expect(prismaMock.pagamento.update).toHaveBeenCalledWith({
      where: { id: 'pag-1' },
      data: { status: 'reembolsado' },
    });
  });

  it('lança erro quando agendamento não existe', async () => {
    prismaMock.agendamento.findFirst.mockResolvedValue(null);

    await expect(atualizarStatus('est-1', 'inexistente', 'confirmado')).rejects.toThrow(
      'Agendamento não encontrado'
    );
  });
});
