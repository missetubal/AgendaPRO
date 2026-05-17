import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AgendaPRO API',
      version: '1.0.0',
      description: 'API de agendamentos para barbearias, salões e consultórios',
    },
    servers: [
      {
        url: 'http://localhost:3333',
        description: 'Desenvolvimento',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Informe o accessToken retornado no login',
        },
      },
      schemas: {
        ErroResponse: {
          type: 'object',
          properties: {
            sucesso: { type: 'boolean', example: false },
            mensagem: { type: 'string', example: 'Mensagem de erro' },
          },
        },
        Estabelecimento: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            nome: { type: 'string', example: 'Barbearia Teste' },
            tipo: {
              type: 'string',
              enum: ['barbearia', 'salao', 'consultorio'],
            },
            telefone: { type: 'string', example: '11999999999' },
            email: { type: 'string', example: 'contato@barbearia.com' },
            endereco: { type: 'string' },
            logo: { type: 'string', nullable: true },
            plano: { type: 'string', enum: ['free', 'pro', 'premium'] },
            slug: { type: 'string', example: 'barbearia-teste' },
            ativo: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Colaborador: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            nome: { type: 'string' },
            email: { type: 'string' },
            telefone: { type: 'string' },
            foto: { type: 'string', nullable: true },
            role: { type: 'string', enum: ['admin', 'colaborador'] },
            ativo: { type: 'boolean' },
          },
        },
        Servico: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            nome: { type: 'string', example: 'Corte Simples' },
            descricao: { type: 'string', nullable: true },
            duracao: {
              type: 'integer',
              example: 30,
              description: 'Duração em minutos',
            },
            preco: { type: 'number', example: 35.0 },
            ativo: { type: 'boolean' },
          },
        },
        Cliente: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            nome: { type: 'string' },
            email: { type: 'string', nullable: true },
            telefone: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Agendamento: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            dataHora: { type: 'string', format: 'date-time' },
            status: {
              type: 'string',
              enum: ['pendente', 'confirmado', 'cancelado', 'concluido'],
            },
            observacao: { type: 'string', nullable: true },
            cliente: { $ref: '#/components/schemas/Cliente' },
            colaborador: { $ref: '#/components/schemas/Colaborador' },
            servico: { $ref: '#/components/schemas/Servico' },
          },
        },
        Pagamento: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            valor: { type: 'number' },
            metodo: { type: 'string', enum: ['pix', 'dinheiro', 'cartao'] },
            status: {
              type: 'string',
              enum: ['pendente', 'pago', 'reembolsado'],
            },
            pixQrCode: { type: 'string', nullable: true },
            pixCopiaECola: { type: 'string', nullable: true },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Autenticação e tokens' },
      {
        name: 'Agendamentos',
        description: 'CRUD de agendamentos e disponibilidade',
      },
      { name: 'Colaboradores', description: 'Gestão de colaboradores' },
      { name: 'Serviços', description: 'Gestão de serviços oferecidos' },
      { name: 'Clientes', description: 'Gestão de clientes' },
      {
        name: 'Estabelecimento',
        description: 'Dados e horários do estabelecimento',
      },
      { name: 'Pagamentos', description: 'Geração de PIX e webhooks' },
    ],
  },
  apis: ['./src/modules/**/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
