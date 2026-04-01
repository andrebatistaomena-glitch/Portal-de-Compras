# Checklist de migração — Certa Procurement

Este documento alinha o **projeto legado** (`comparativo-precos`) com a **nova base** do portal **Certa Procurement** (React + TypeScript + rotas + layout corporativo).

---

## 1. O que você tem hoje no repositório

| Área | Situação |
|------|----------|
| **Nova base** | `src/app/`, `src/main.tsx`, layout (`AppShell`, `AppSidebar`, `AppHeader`), `AuthContext` com **login mock** (`src/services/auth/mockAuthService.ts`) |
| **Legado (JSX)** | `MapaCotacao.jsx`, `ListaCotacoes.jsx`, `ComprasMensais.jsx`, `Sidebar.jsx`, `LoginPage.jsx`, `api.js`, utilitários (`utils/cotacao.js`, `comprasMensais.js`) |
| **Backend** | `server/index.js` — Express + sessão + SQLite (sql.js): auth, cotações, compras mensais |

O `App.jsx` antigo foi substituído por `src/app/App.tsx`. O legado **não está plugado nas rotas novas** até você importar e registrar.

---

## 2. Rotas oficiais do produto (já criadas)

Use estes caminhos como **contrato** da aplicação (URLs estáveis para integração futura / NetSuite).

| Rota | Módulo | Arquivo atual (placeholder) |
|------|--------|-----------------------------|
| `/login` | Login | `src/pages/auth/LoginPage.tsx` |
| `/recuperar-senha` | Pedido de recuperação (e-mail) | `src/pages/auth/ForgotPasswordPage.tsx` |
| `/redefinir-senha` | Nova senha (link do e-mail) | `src/pages/auth/ResetPasswordPage.tsx` |
| `/dashboard` | Dashboard | `src/pages/dashboard/DashboardPage.tsx` |
| `/requisicoes` | Requisições | `src/pages/requisitions/RequisitionsPage.tsx` (mock + filtros + drawer) |
| `/cotacoes` | Cotações / mapa | `src/pages/quotations/QuotationsPage.tsx` |
| `/fornecedores` | Fornecedores | `src/pages/suppliers/SuppliersPage.tsx` |
| `/pedidos` | Pedidos / follow-up | `src/pages/orders/OrdersPage.tsx` |
| `/contratos` | Contratos | `src/pages/contracts/ContractsPage.tsx` |
| `/indicadores` | KPIs | `src/pages/indicators/IndicatorsPage.tsx` |
| `/usuarios` | Usuários (só admin) | `src/pages/users/UsersPage.tsx` |
| `/notificacoes` | Central de alertas | `src/pages/notifications/NotificationsCenterPage.tsx` |
| `/integracoes` | Arquitetura / integrações (só admin) | `src/pages/integrations/IntegrationsPage.tsx` |
| `/configuracoes` | Configurações | `src/pages/settings/SettingsPage.tsx` |

**Legado sugerido (rotas temporárias até portar o código):**

| Rota sugerida | Origem legado | Ação |
|---------------|---------------|------|
| `/cotacoes/mapa` | `MapaCotacao.jsx` | Substituir por `QuotationsPage` quando o TS estiver pronto |
| `/cotacoes/lista` | `ListaCotacoes.jsx` | Idem |
| `/compras-mensais` | `ComprasMensais.jsx` | Pode virar subrota de `Indicadores` ou `Configurações` conforme produto |

Registre essas rotas em `src/app/AppRoutes.tsx` quando for integrar.

---

## 3. API REST atual (backend local)

Base URL no dev: `VITE_API_URL` ou `http://localhost:3001` (ver `src/api.js`).

| Método | Endpoint | Uso |
|--------|----------|-----|
| `GET` | `/api/auth/me` | Sessão atual |
| `POST` | `/api/auth/login` | `{ email, senha }` → `{ user }` |
| `POST` | `/api/auth/logout` | Encerra sessão (cookie) |
| `GET` | `/api/cotacoes` | Lista cotações (autenticado) |
| `POST` | `/api/cotacoes` | Salva/atualiza cotação |
| `GET` | `/api/compras/:mes/:unidade` | Compras mensais |
| `POST` | `/api/compras` | Persiste compras mensais |

**Próximo passo de integração:** criar `src/services/api/client.ts` (fetch + `credentials: 'include'`) e migrar `api.js` → TypeScript; no `AuthContext`, alternar entre **mock** e **API real** com `import.meta.env.VITE_USE_AUTH_API` (ou similar).

---

## 4. Estrutura de pastas alvo (escalável)

```
src/
  app/                 # App.tsx, AppRoutes.tsx, navigation.ts
  components/
    layout/            # Shell, sidebar, header
    routing/           # ProtectedRoute, RoleRoute
    ui/                # (futuro) DataTable, Modal, Drawer, Badge
  contexts/            # AuthContext, NotificationContext, (futuro) Theme
  pages/               # Por domínio: auth/, dashboard/, quotations/, ...
  services/
    api/               # client REST, endpoints por domínio
    auth/              # mockAuthService + (futuro) apiAuthService
  types/               # DTOs e enums (requisição, cotação, pedido, ...)
  mock/                # Dados fictícios até o backend corporativo
  styles/              # certa-procurement.css + tokens
```

Ao portar um `.jsx` legado, prefira **nova pasta** em `pages/<domínio>/` e tipos em `types/`.

---

## 5. Ordem recomendada de migração (fases)

### Fase A — Fundação (estabilizar antes de tudo)

- [ ] Rodar `npm install` e `npm run dev` na máquina local.
- [ ] Ajustar `eslint` se houver erros de configuração.
- [ ] Criar `src/services/api/client.ts` e tipar `login` / `me` / `logout` alinhados ao `server`.
- [ ] (Opcional) Unificar auth: mock para demo, API para dev com servidor ligado.

### Fase B — Cotações (maior valor do legado)

- [ ] Converter `api.js` → `src/services/api/cotacoes.ts` (usar tipos para `suppliers`, `rows`, etc.).
- [ ] Mover `MapaCotacao.jsx` → `src/pages/quotations/QuotationMapPage.tsx` (incremental).
- [ ] Mover `ListaCotacoes.jsx` → `src/pages/quotations/QuotationListPage.tsx`.
- [ ] Registrar rotas filhas em `AppRoutes` (`/cotacoes`, `/cotacoes/mapa`, `/cotacoes/lista` ou abas dentro de `QuotationsPage`).
- [ ] Portar `utils/cotacao.js` → `src/domain/quotations/` (funções puras + testes futuros).

### Fase C — Compras mensais

- [ ] Portar `ComprasMensais.jsx` + `utils/comprasMensais.js` para TS.
- [ ] Definir rota definitiva (`/indicadores/compras-mensais` ou módulo próprio).
- [ ] Reutilizar endpoints `/api/compras/...`.

### Fase D — Dashboard e demais módulos (produto novo)

- [x] Telas de integrações e configurações implementadas (`IntegrationsPage`, `SettingsPage`).
- [ ] Introduzir `mock/` + gráficos (ex.: Recharts) nos KPIs.
- [ ] Implementar tabelas, filtros, modais e drawers conforme especificação do produto.

### Fase E — Governança e integrações

- [ ] Usuários: CRUD mock → API.
- [ ] Integrações: tela arquitetural + variáveis de ambiente para NetSuite/ERP.
- [ ] Auditoria: componente reutilizável de timeline + tipos em `types/audit.ts`.

---

## 6. Mapa rápido: legado → destino

| Arquivo legado | Destino sugerido |
|----------------|------------------|
| `Sidebar.jsx` | Substituído por `AppSidebar.tsx` + `navigation.ts` |
| `LoginPage.jsx` | Substituído por `pages/auth/LoginPage.tsx` |
| `MapaCotacao.jsx` | `pages/quotations/QuotationMapPage.tsx` |
| `ListaCotacoes.jsx` | `pages/quotations/QuotationListPage.tsx` |
| `ComprasMensais.jsx` | `pages/indicators/MonthlyPurchasesPage.tsx` (nome ajustável) |
| `api.js` | `services/api/*.ts` + `client.ts` |
| `PlaceholderPage.jsx` | Substituído por `ModulePage.tsx` + páginas por rota |

---

## 7. Perfis (admin vs comprador)

Regras atuais em `src/app/navigation.ts`:

- **Administrador:** vê também **Usuários** e **Integrações**.
- **Comprador:** não vê esses itens no menu; acesso direto à URL é bloqueado por `RoleRoute` (redireciona para `/dashboard`).

Ao migrar telas legadas, respeite o mesmo padrão ou refine permissões por rota.

---

## 8. Checklist final “projeto refeito”

- [ ] Nenhum `import` do `App.jsx` antigo; entrada única `src/main.tsx` → `src/app/App.tsx`.
- [ ] Legado JSX removido ou isolado em pasta `legacy/` com rotas explícitas.
- [ ] API tipada; variáveis `VITE_*` documentadas em `.env.example`.
- [ ] Build: `npm run build` ok; servidor em produção serve `dist` + `/api` como hoje.
- [ ] README na raiz com `npm run dev` e `npm run server` para full stack local.

---

## 9. Comandos úteis

```bash
# Frontend (Vite)
npm run dev

# API + SQLite (sessão e dados atuais)
npm run server
```

Defina no `.env` (ou `.env.local`):

```env
VITE_API_URL=http://localhost:3001
# Futuro: VITE_USE_AUTH_API=true
```

---

*Última atualização: alinhado ao estado do repositório `certa-procurement` (layout + rotas + mock de auth).*
