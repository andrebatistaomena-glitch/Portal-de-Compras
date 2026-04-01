# Certa Procurement

Portal corporativo de gestão de compras (React + TypeScript + Vite).

## Uso real (API + SQLite + sessão)

1. Instalar dependências do front **e** do servidor:

   ```bash
   npm run install:all
   ```

2. Copiar `.env.example` para `.env.local` e usar **`VITE_USE_AUTH_API=true`** e **`VITE_SHOW_QUOTATION_DEMOS=false`** (ver ficheiro para comentários).

3. **Dois terminais** em desenvolvimento:

   ```bash
   npm run server:dev
   ```

   ```bash
   npm run dev
   ```

   Abrir `http://localhost:5173`, iniciar sessão com um utilizador da base (ex.: e-mail em `server/db.js` — _seed_).

4. **Cotações**: criar/editar/eliminar na página Cotações — os mapas ficam em **`server/data/comparativo.db`**, associados ao utilizador autenticado.

5. **Produção num só processo** (mesma origem para cookie de sessão):

   ```bash
   npm run build
   npm run server
   ```

   Abrir `http://localhost:3001` (API + ficheiros estáticos de `dist/`).

Defina **`SESSION_SECRET`** forte no ambiente de produção.

### Deploy e recuperação de senha

- **`APP_PUBLIC_URL`**: URL pública do portal **sem barra final** (ex.: `https://compras.empresa.com`). Usada no link enviado por e-mail (`/redefinir-senha?token=...`). Se usar só a porta 3001 em local, pode ser `http://localhost:3001`.
- **SMTP** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`): em **`NODE_ENV=production`** o envio de e-mail para recuperação de senha é obrigatório; sem isso o pedido de “esqueci a senha” devolve erro 503.
- Em desenvolvimento, sem SMTP, o link de recuperação é impresso no **consola do servidor** para testes.
- **Persistência**: monte um volume na pasta **`server/data/`** (ficheiro `comparativo.db`) para não perder utilizadores e dados entre deploys.
- **HTTPS**: com `NODE_ENV=production`, o cookie de sessão usa `secure: true` por omissão; defina **`COOKIE_SECURE`** se precisar de um valor explícito. Atrás de reverse proxy, use **`TRUST_PROXY=true`**.

## O que ainda é mock no UI

Com **`VITE_USE_AUTH_API=true`**, login e **cotações (mapa comparativo)** usam o backend. Outras áreas (requisições, fornecedores da lista, pedidos, etc.) podem continuar com dados de demonstração até serem ligadas a endpoints.

## Desenvolvimento só front (demo)

```bash
npm install
npm run dev
```

Com `VITE_USE_AUTH_API=false`, login e cotações podem usar `localStorage` / exemplos opcionais (`VITE_SHOW_QUOTATION_DEMOS`).

## API local (Express + SQLite)

Ver **[docs/API.md](./docs/API.md)** — auth, cotações (mapa JSON), cotações legado, compras mensais.

## Migração do projeto antigo

**[docs/MIGRATION.md](./docs/MIGRATION.md)**

## Build

```bash
npm run build
```

---

*Certa Procurement — base preparada para integração futura com NetSuite e notificações.*
