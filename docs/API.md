# API e autenticação (avanço funcional)

O repositório inclui um servidor Express em `server/` com:

- **SQLite** (`server/data/comparativo.db`) via `sql.js`
- **Sessão HTTP** (cookie) para login
- Rotas: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, recuperação de senha (abaixo), entre outras

## Desenvolvimento (Vite + API)

1. **Terminal 1 — API** (porta `3001`):

   ```bash
   npm run server:dev
   ```

2. **Terminal 2 — frontend** com login real:

   Crie `.env` ou `.env.local` na raiz do projeto:

   ```env
   VITE_USE_AUTH_API=true
   VITE_SHOW_QUOTATION_DEMOS=false
   ```

   Depois:

   ```bash
   npm run dev
   ```

   O `vite.config.ts` faz **proxy** de `/api` → `http://localhost:3001`, para o cookie de sessão ficar no mesmo origem (`localhost:5173`).

## Modo apenas mock (sem servidor)

Não defina `VITE_USE_AUTH_API` ou use `false`. O login continua com `localStorage` e utilizadores em `src/mock/mockUsers.ts`.

## Produção

Servir o build estático **pelo mesmo Express** que expõe `/api` (já previsto em `server/index.js` se existir a pasta `dist/` na raiz), para sessão e ficheiros partilharem origem.

Configure **`APP_PUBLIC_URL`**, **`SESSION_SECRET`** e, em produção, **SMTP** — ver `.env.example` e `README.md`.

## Recuperação de senha

| Método | Rota | Corpo / query | Descrição |
|--------|------|----------------|-----------|
| `POST` | `/api/auth/forgot-password` | `{ "email": "..." }` | Gera token (1 h), envia e-mail com link `{APP_PUBLIC_URL}/redefinir-senha?token=...`. Resposta genérica para não revelar se o e-mail existe. |
| `GET` | `/api/auth/reset-password/validate` | `?token=...` | `{ "valid": true \| false }` — se o token ainda é válido. |
| `POST` | `/api/auth/reset-password` | `{ "token": "...", "senha": "..." }` | Define nova senha (mín. 6 caracteres) e invalida tokens desse utilizador. |

A UI usa as rotas **`/recuperar-senha`** (pedido) e **`/redefinir-senha`** (formulário após o link do e-mail).

## Cotações — mapa comparativo (JSON)

Persistência por utilizador (`owner_id` = `session.user.id`). O corpo é o objeto **`QuotationMapData`** usado no front (fornecedores, itens, lances, etc.).

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/quotation-maps` | Lista todas as cotações do utilizador (array JSON). |
| `POST` | `/api/quotation-maps` | Cria ou atualiza uma cotação (body = `QuotationMapData`). Não permite sobrescrever cotação de outro utilizador. |
| `DELETE` | `/api/quotation-maps/:id` | Remove a cotação do utilizador. |

Requer cookie de sessão (mesmo fluxo que `GET /api/auth/me`).

## Próximos passos sugeridos

- Ligar requisições, fornecedores (diretório) e outras páginas a endpoints dedicados.
