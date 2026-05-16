import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import estabelecimentoRoutes from './modules/estabelecimento/estabelecimento.routes.js';
import colaboradorRoutes from './modules/colaborador/colaborador.routes.js';
import servicoRoutes from './modules/servico/servico.routes.js';
import agendamentoRoutes from './modules/agendamento/agendamento.routes.js';
import clienteRoutes from './modules/cliente/cliente.routes.js';
import pagamentoRoutes from './modules/pagamento/pagamento.routes.js';

const app = express();

const origensPermitidas = [env.frontendUrl, env.mobileUrl].filter(
  (url): url is string => Boolean(url)
);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origensPermitidas.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origem não permitida pelo CORS'));
      }
    },
    credentials: true,
  })
);

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    message: {
      sucesso: false,
      mensagem: 'Muitas requisições. Tente novamente em 1 minuto.',
    },
  })
);

app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', servico: 'AgendaPRO API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/estabelecimento', estabelecimentoRoutes);
app.use('/api/colaboradores', colaboradorRoutes);
app.use('/api/servicos', servicoRoutes);
app.use('/api/agendamentos', agendamentoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/pagamentos', pagamentoRoutes);

app.use(errorMiddleware);

export default app;
