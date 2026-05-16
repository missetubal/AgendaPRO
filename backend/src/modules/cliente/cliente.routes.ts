import { Router } from 'express';
import * as clienteController from './cliente.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', clienteController.listar);
router.post('/', clienteController.criar);
router.put('/:id', clienteController.atualizar);
router.get('/:id/historico', clienteController.historico);

export default router;
