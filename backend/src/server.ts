import app from './app.js';
import { env } from './config/env.js';
import { conectarBanco } from './config/database.js';
import { iniciarJobNotificacoes } from './jobs/notificacao.job.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  try {
    await conectarBanco();
    iniciarJobNotificacoes();

    app.listen(env.port, () => {
      logger.info(`AgendaPRO API rodando em http://localhost:${env.port}`);
    });
  } catch (error) {
    logger.error('Falha ao iniciar servidor', error);
    process.exit(1);
  }
}

bootstrap();
