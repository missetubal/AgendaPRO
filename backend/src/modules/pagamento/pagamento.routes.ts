import { Router } from 'express';
import * as pagamentoController from './pagamento.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/webhook', pagamentoController.webhook);

router.use(authMiddleware);

router.post('/pix', pagamentoController.gerarPix);
router.get('/:id', pagamentoController.buscar);

export default router;
