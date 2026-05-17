import { Router } from 'express';
import * as servicoController from './servico.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * tags:
 *   - name: Serviços
 *     description: Gestão de serviços oferecidos
 */

/**
 * @swagger
 * /api/servicos:
 *   get:
 *     tags: [Serviços]
 *     summary: Listar serviços
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de serviços
 *
 *   post:
 *     tags: [Serviços]
 *     summary: Criar serviço
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, duracao, preco]
 *             properties:
 *               nome: { type: string, example: 'Corte Simples' }
 *               descricao: { type: string, nullable: true, example: 'Corte básico' }
 *               duracao: { type: integer, example: 30 }
 *               preco: { type: number, example: 35.0 }
 *     responses:
 *       201:
 *         description: Serviço criado
 */

/**
 * @swagger
 * /api/servicos/{id}:
 *   put:
 *     tags: [Serviços]
 *     summary: Atualizar serviço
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
 *               nome: { type: string, example: 'Corte Premium' }
 *               descricao: { type: string, nullable: true }
 *               duracao: { type: integer, example: 45 }
 *               preco: { type: number, example: 60.0 }
 *               ativo: { type: boolean }
 *     responses:
 *       200:
 *         description: Serviço atualizado
 */

/**
 * @swagger
 * /api/servicos/{id}:
 *   delete:
 *     tags: [Serviços]
 *     summary: Desativar serviço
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
 *         description: Serviço desativado
 */

const router = Router();

router.use(authMiddleware);

router.get('/', servicoController.listar);
router.post('/', servicoController.criar);
router.put('/:id', servicoController.atualizar);
router.delete('/:id', servicoController.desativar);

export default router;
