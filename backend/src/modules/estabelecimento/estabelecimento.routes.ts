import { Router } from 'express';
import * as estabelecimentoController from './estabelecimento.controller.js';
import { authMiddleware, requireAdmin } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/:id', estabelecimentoController.buscar);
router.put('/:id', requireAdmin, estabelecimentoController.atualizar);
router.get('/:id/horarios', estabelecimentoController.listarHorarios);
router.put('/:id/horarios', requireAdmin, estabelecimentoController.atualizarHorarios);

export default router;
