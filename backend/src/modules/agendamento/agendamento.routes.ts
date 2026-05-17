import { Router } from 'express';
import * as agendamentoController from './agendamento.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Agendamentos
 *     description: CRUD de agendamentos e disponibilidade
 */

/**
 * @swagger
 * /api/agendamentos/dashboard:
 *   get:
 *     tags: [Agendamentos]
 *     summary: Dashboard do dia (resumo)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumo do dia
 */

/**
 * @swagger
 * /api/agendamentos/disponibilidade:
 *   get:
 *     tags: [Agendamentos]
 *     summary: Ver disponibilidade
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: colaboradorId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: servicoId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: data
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Disponibilidade
 */

/**
 * @swagger
 * /api/agendamentos:
 *   get:
 *     tags: [Agendamentos]
 *     summary: Listar agendamentos
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de agendamentos
 *
 *   post:
 *     tags: [Agendamentos]
 *     summary: Criar agendamento
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [colaboradorId, servicoId, dataHora]
 *             properties:
 *               colaboradorId: { type: string, format: uuid }
 *               servicoId: { type: string, format: uuid }
 *               dataHora: { type: string, format: date-time }
 *               observacao: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Agendamento criado
 */

/**
 * @swagger
 * /api/agendamentos/{id}:
 *   put:
 *     tags: [Agendamentos]
 *     summary: Atualizar agendamento
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataHora: { type: string, format: date-time }
 *               observacao: { type: string, nullable: true }
 *     responses:
 *       200:
 *         description: Agendamento atualizado
 */

/**
 * @swagger
 * /api/agendamentos/{id}/status:
 *   patch:
 *     tags: [Agendamentos]
 *     summary: Atualizar status do agendamento
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pendente, confirmado, cancelado, concluido]
 *     responses:
 *       200:
 *         description: Status atualizado
 *       400:
 *         description: Transição inválida
 */

const router = Router();

router.use(authMiddleware);

router.get('/dashboard', agendamentoController.dashboard);
router.get('/disponibilidade', agendamentoController.disponibilidade);
router.get('/', agendamentoController.listar);
router.post('/', agendamentoController.criar);
router.put('/:id', agendamentoController.atualizar);
router.patch('/:id/status', agendamentoController.atualizarStatus);

export default router;
