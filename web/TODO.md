# AgendaPRO - TODO (Migração frontend JS -> TS)

## Planejado

- [x] Criar `web/tsconfig.json` com `strict: true` (React + Vite)

- [x] Instalar tipos: `@types/react`, `@types/react-dom`, `@types/node`

- [x] Renomear arquivos `web/src/**/*.jsx -> .tsx` e `web/src/**/*.js -> .ts` e ajustar imports

- [x] Criar `web/src/types/index.ts` com todas as interfaces/marcos

- [x] Tipar `web/src/store/auth.store.ts` (interfaces Usuario/Estabelecimento/AuthState + Zustand persist)

- [x] Tipar `web/src/services/api.ts` (ApiResponse<T> + interceptors Axios sem `any`)

- [x] Tipar hooks `useAuth.ts` e `useAgendamento.ts`

- [x] Tipar UI components (Button/Input/Modal/Calendar) com props explícitas

- [ ] Tipar páginas (Login/Register/Dashboard/AgendaView/NovoAgendamento/Colaboradores/Servicos/Configuracoes)
- [ ] Tipar layout/rotas (PrivateRoute/Header/Sidebar)
- [x] Rodar `npm run build` no `web/` para validar
