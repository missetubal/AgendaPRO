import { Router } from 'express';
import * as colaboradorController from './colaborador.controller.js';
import { authMiddleware, requireAdmin } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', colaboradorController.listar);
router.post('/', requireAdmin, colaboradorController.criar);
router.put('/:id', requireAdmin, colaboradorController.atualizar);
router.delete('/:id', requireAdmin, colaboradorController.desativar);
router.get('/:id/agenda', colaboradorController.agenda);

export default router;
