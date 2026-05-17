import { Router } from 'express';
import * as colaboradorController from './colaborador.controller.js';
import {
  authMiddleware,
  requireAdmin,
} from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Colaboradores
 *     description: Gestão de colaboradores
 */

/**
 * @swagger
 * /api/colaboradores:
 *   get:
 *     tags: [Colaboradores]
 *     summary: Listar colaboradores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de colaboradores
 *
 *   post:
 *     tags: [Colaboradores]
 *     summary: Criar colaborador (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, telefone, role]
 *             properties:
 *               nome: { type: string, example: João Silva }
 *               email: { type: string, example: colaborador@teste.com }
 *               telefone: { type: string, example: '11999999999' }
 *               foto: { type: string, nullable: true }
 *               role: { type: string, enum: [admin, colaborador] }
 *               ativo: { type: boolean }
 *     responses:
 *       201:
 *         description: Colaborador criado
 */

/**
 * @swagger
 * /api/colaboradores/{id}:
 *   put:
 *     tags: [Colaboradores]
 *     summary: Atualizar colaborador (admin)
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
 *               email: { type: string }
 *               telefone: { type: string }
 *               foto: { type: string, nullable: true }
 *               role: { type: string, enum: [admin, colaborador] }
 *               ativo: { type: boolean }
 *     responses:
 *       200:
 *         description: Colaborador atualizado
 */

/**
 * @swagger
 * /api/colaboradores/{id}:
 *   delete:
 *     tags: [Colaboradores]
 *     summary: Desativar colaborador (admin)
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
 *         description: Colaborador desativado
 */

/**
 * @swagger
 * /api/colaboradores/{id}/agenda:
 *   get:
 *     tags: [Colaboradores]
 *     summary: Agendamentos do colaborador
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
 *         description: Agenda do colaborador
 */

const router = Router();

router.use(authMiddleware);

router.get('/', colaboradorController.listar);
router.post('/', requireAdmin, colaboradorController.criar);
router.put('/:id', requireAdmin, colaboradorController.atualizar);
router.delete('/:id', requireAdmin, colaboradorController.desativar);
router.get('/:id/agenda', colaboradorController.agenda);

export default router;
