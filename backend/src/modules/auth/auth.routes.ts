import { Router } from 'express';
import * as authController from './auth.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from '../../validators/auth.validator.js';

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Autenticação e tokens
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Cadastrar estabelecimento e administrador
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estabelecimento, admin]
 *             properties:
 *               estabelecimento:
 *                 type: object
 *                 required: [nome, tipo, telefone, email, endereco]
 *                 properties:
 *                   nome: { type: string, example: Barbearia Teste }
 *                   tipo: { type: string, enum: [barbearia, salao, consultorio] }
 *                   telefone: { type: string, example: '11999999999' }
 *                   email: { type: string, example: contato@barbearia.com }
 *                   endereco: { type: string, example: 'Rua Teste, 123' }
 *               admin:
 *                 type: object
 *                 required: [nome, email, senha, telefone]
 *                 properties:
 *                   nome: { type: string, example: João Silva }
 *                   email: { type: string, example: admin@barbearia.com }
 *                   senha: { type: string, example: '123456' }
 *                   telefone: { type: string, example: '11988888888' }
 *     responses:
 *       201:
 *         description: Estabelecimento criado com sucesso
 *       409:
 *         description: E-mail já cadastrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErroResponse'
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login e geração de tokens
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email: { type: string, example: admin@barbearia.com }
 *               senha: { type: string, example: '123456' }
 *     responses:
 *       200:
 *         description: Tokens gerados com sucesso
 *       401:
 *         description: Credenciais inválidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErroResponse'
 */

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Renovar accessToken
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: '...' }
 *     responses:
 *       200:
 *         description: accessToken renovado com sucesso
 *       401:
 *         description: refreshToken inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErroResponse'
 */

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Encerrar sessão
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: '...' }
 *     responses:
 *       200:
 *         description: Logout realizado com sucesso
 *       401:
 *         description: refreshToken inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErroResponse'
 */

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.post('/logout', validate(refreshSchema), authController.logout);

export default router;
