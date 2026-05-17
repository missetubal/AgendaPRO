import { Router } from 'express';
import * as pagamentoController from './pagamento.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Pagamentos
 *     description: Geração de PIX e webhooks
 */

/**
 * @swagger
 * /api/pagamentos/webhook:
 *   post:
 *     tags: [Pagamentos]
 *     summary: Webhook de pagamento (Mercado Pago)
 *     responses:
 *       200:
 *         description: Webhook recebido
 */

/**
 * @swagger
 * /api/pagamentos/pix:
 *   post:
 *     tags: [Pagamentos]
 *     summary: Gerar pagamento PIX
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [agendamentoId, valor]
 *             properties:
 *               agendamentoId: { type: string, format: uuid }
 *               valor: { type: number }
 *     responses:
 *       201:
 *         description: PIX gerado
 */

/**
 * @swagger
 * /api/pagamentos/{id}:
 *   get:
 *     tags: [Pagamentos]
 *     summary: Buscar pagamento
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Pagamento encontrado
 */

const router = Router();

router.post('/webhook', pagamentoController.webhook);

router.use(authMiddleware);

router.post('/pix', pagamentoController.gerarPix);
router.get('/:id', pagamentoController.buscar);

export default router;
