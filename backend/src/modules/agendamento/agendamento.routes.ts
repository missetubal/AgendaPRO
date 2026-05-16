import { Router } from 'express';
import * as agendamentoController from './agendamento.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/dashboard', agendamentoController.dashboard);
router.get('/disponibilidade', agendamentoController.disponibilidade);
router.get('/', agendamentoController.listar);
router.post('/', agendamentoController.criar);
router.put('/:id', agendamentoController.atualizar);
router.patch('/:id/status', agendamentoController.atualizarStatus);

export default router;
