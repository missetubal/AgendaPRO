import { Router } from 'express';
import * as estabelecimentoController from './estabelecimento.controller.js';
import {
  authMiddleware,
  requireAdmin,
} from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Estabelecimento
 *     description: Dados e horários do estabelecimento
 */

/**
 * @swagger
 * /api/estabelecimento/{id}:
 *   get:
 *     tags: [Estabelecimento]
 *     summary: Buscar dados do estabelecimento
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
 *         description: Dados do estabelecimento
 *
 *   put:
 *     tags: [Estabelecimento]
 *     summary: Atualizar estabelecimento (admin)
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
 *               telefone: { type: string }
 *               email: { type: string }
 *               endereco: { type: string }
 *               logo: { type: string, nullable: true }
 *               plano: { type: string, enum: [free, pro, premium] }
 *               ativo: { type: boolean }
 *     responses:
 *       200:
 *         description: Estabelecimento atualizado
 */

/**
 * @swagger
 * /api/estabelecimento/{id}/horarios:
 *   get:
 *     tags: [Estabelecimento]
 *     summary: Listar horários do estabelecimento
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
 *         description: Horários
 */

/**
 * @swagger
 * /api/estabelecimento/{id}/horarios:
 *   put:
 *     tags: [Estabelecimento]
 *     summary: Atualizar horários do estabelecimento (admin)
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
 *               horarios: { type: array, items: { type: object } }
 *     responses:
 *       200:
 *         description: Horários atualizados
 */

const router = Router();

router.use(authMiddleware);

router.get('/:id', estabelecimentoController.buscar);
router.put('/:id', requireAdmin, estabelecimentoController.atualizar);
router.get('/:id/horarios', estabelecimentoController.listarHorarios);
router.put(
  '/:id/horarios',
  requireAdmin,
  estabelecimentoController.atualizarHorarios,
);

export default router;
