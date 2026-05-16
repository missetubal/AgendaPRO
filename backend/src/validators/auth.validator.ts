import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    estabelecimento: z.object({
      nome: z.string().min(2),
      tipo: z.enum(['barbearia', 'salao', 'consultorio']),
      telefone: z.string().min(8),
      email: z.string().email(),
      endereco: z.string().min(5),
    }),
    admin: z.object({
      nome: z.string().min(2),
      email: z.string().email(),
      senha: z.string().min(6),
      telefone: z.string().min(8),
    }),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    senha: z.string().min(1),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1),
  }),
});
