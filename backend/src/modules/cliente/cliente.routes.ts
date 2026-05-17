import { Router } from 'express';
import * as clienteController from './cliente.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Clientes
 *     description: Gestão de clientes
 */

/**
 * @swagger
 * /api/clientes:
 *   get:
 *     tags: [Clientes]
 *     summary: Listar clientes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de clientes
 *
 *   post:
 *     tags: [Clientes]
 *     summary: Criar cliente
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, telefone]
 *             properties:
 *               nome: { type: string, example: Maria Silva }
 *               email: { type: string, nullable: true, example: maria@exemplo.com }
 *               telefone: { type: string, example: '11999999999' }
 *     responses:
 *       201:
 *         description: Cliente criado
 */

/**
 * @swagger
 * /api/clientes/{id}:
 *   put:
 *     tags: [Clientes]
 *     summary: Atualizar cliente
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
 *               nome: { type: string }
 *               email: { type: string, nullable: true }
 *               telefone: { type: string }
 *     responses:
 *       200:
 *         description: Cliente atualizado
 */

/**
 * @swagger
 * /api/clientes/{id}/historico:
 *   get:
 *     tags: [Clientes]
 *     summary: Histórico do cliente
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
 *         description: Histórico do cliente
 */

const router = Router();

router.use(authMiddleware);

router.get('/', clienteController.listar);
router.post('/', clienteController.criar);
router.put('/:id', clienteController.atualizar);
router.get('/:id/historico', clienteController.historico);

export default router;
