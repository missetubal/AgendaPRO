# AgendaPRO

SaaS de agendamentos para barbearias, salões de beleza e consultórios médicos/odontológicos.

## Estrutura

```
AgendaPRO/
├── backend/    # Node.js + Express + Prisma + PostgreSQL
├── web/        # Painel admin React + Vite + Tailwind
└── mobile/     # App cliente React Native (Expo) + NativeWind
```

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

## 1. Backend

```bash
cd backend
cp .env.example .env
# Edite .env com DATABASE_URL e secrets

npm install
npm run db:generate
npm run db:migrate   # add_notificado_slug (ou: npm run db:push)

npm run dev          # http://localhost:3333 (TypeScript + tsx)
npm run build        # compila para dist/
npm test             # Jest
npm run test:coverage
```

### Endpoints principais

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastro estabelecimento + admin |
| POST | `/api/auth/login` | Login JWT |
| GET | `/api/agendamentos` | Listar agendamentos |
| POST | `/api/agendamentos` | Criar (valida conflito e horário) |
| GET | `/api/agendamentos/disponibilidade` | Slots livres |

## 2. Painel Web (Admin)

```bash
cd web
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

Login com o e-mail/senha do administrador criado no registro.

## 3. App Mobile (Cliente)

```bash
cd mobile
npm install
# Adicione assets/icon.png ou rode: npx expo prebuild (opcional)

npm start
# Pressione 'i' (iOS) ou 'a' (Android) no terminal Expo
```

> No emulador Android, use `http://10.0.2.2:3333/api` em `app.json` → `extra.apiUrl`.

## Regras de negócio implementadas

1. **Conflito de agenda** — bloqueia sobreposição de horários por colaborador
2. **Horário válido** — apenas dentro do expediente do estabelecimento
3. **Lembretes SMS** — job `node-cron` a cada hora (Twilio)
4. **Cancelamento** — gratuito até 2h antes do horário
5. **Planos** — free (50 agend./mês, 1 colab.), pro (5 colab.), premium (ilimitado)

## Stack

- **Backend:** Express, Prisma, Zod, JWT, Winston, Helmet, Rate Limit
- **Web:** React 18, Vite, Tailwind, React Router, Recharts, react-big-calendar
- **Mobile:** Expo 52, NativeWind, React Navigation, react-native-calendars
- **Integrações:** Mercado Pago (PIX), Twilio (SMS), Firebase (push — preparado), S3/Cloudinary

## Próximos passos sugeridos

- [ ] Endpoint público mobile por slug do estabelecimento
- [ ] Upload de logo (S3/Cloudinary)
- [ ] Testes automatizados (Jest/Supertest)
- [ ] Docker Compose para PostgreSQL
