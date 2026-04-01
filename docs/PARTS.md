# Entregas em partes — Certa Procurement

## Parte 1 — Dashboard
- KPIs, gráficos (Recharts), alertas, timeline, tabelas de atrasos e contratos.
- Dados: `src/mock/dashboard.mock.ts`
- Página: `src/pages/dashboard/DashboardPage.tsx`

## Parte 2 — Requisições *(esta entrega)*
- Lista com **dados mockados**, **filtros** (busca, status, categoria, comprador), **badges** de status e urgência, **paginação** simples.
- **Drawer** lateral com detalhe, comentários internos e **auditoria** (mock).
- **Modal** “Nova requisição” como placeholder até existir `POST /api/requisitions`.
- Tipos: `src/types/requisition.ts`
- Mock: `src/mock/requisitions.mock.ts`
- UI: `src/styles/requisitions.css`
- Página: `src/pages/requisitions/RequisitionsPage.tsx`

## Parte 3 — Cotações
- Aba **Lista** + **Mapa comparativo**; matriz item × fornecedor; chips de melhor preço / prazo / recomendado; bloco de decisão (mock).
- Tipos: `src/types/quotation.ts` · Mock: `src/mock/quotations.mock.ts` · Estilos: `src/styles/quotations.css`

## Parte 4 — Fornecedores *(esta entrega)*
- **KPIs** (ativos, em análise, nota média, atraso médio), **filtros** (busca, categoria, status), **tabela** com indicadores e **drawer** com cadastro, contato, métricas e vínculos simulados.
- Tipos: `src/types/supplier.ts` · Mock: `src/mock/suppliers.mock.ts` · Estilos: `src/styles/suppliers.css`

## Parte 5 — Pedidos / Follow-up *(esta entrega)*
- KPIs (atrasados, próximo vencimento, em andamento, entregues), filtros, tabela com **destaque vermelho** em atrasos, botão **Cobrar fornecedor** + modal com e-mail simulado.
- Tipos: `src/types/orderFollowUp.ts` · Mock: `src/mock/orders.mock.ts` · Estilos: `src/styles/orders.css`

## Parte 6 — Contratos *(esta entrega)*
- KPIs, filtro **janela de 90 dias**, tabela com **badge Alerta**, drawer com banner de renovação e botões **Renovar / Não renovar / Em análise** (estado local mock).
- Tipos: `src/types/contract.ts` · Mock: `src/mock/contracts.mock.ts` · Estilos: `src/styles/contracts.css`

## Parte 7 — Indicadores *(esta entrega)*
- Seletor **Hoje / Semana / Mês / Trimestre / Ano**; KPIs (compras, economia, tempo REQ, atrasos, SLA, contratos, melhor/pior fornecedor); gráficos Recharts por categoria, comprador e centro de custo.
- Tipos: `src/types/indicators.ts` · Mock: `src/mock/indicators.mock.ts` · Estilos: `src/styles/indicators.css`

## Parte 8 — Usuários *(esta entrega)*
- Tela só **administrador** (`RoleRoute`); KPIs, filtros, tabela, **drawer** com detalhes; botões Editar / Senha desabilitados (futuro API).
- Tipos: `PortalUser` em `src/types/user.ts` · Mock: `src/mock/portalUsers.mock.ts` · Estilos: `src/styles/users.css`

## Parte 9 — Notificações *(esta entrega)*
- Lista com **tipos** (contrato, pedido, requisição, cotação, fornecedor), **severidade** (info / warning / danger), filtros por tipo e “somente não lidas”, **marcar como lida** e **marcar todas**.
- Estado global: `NotificationContext` (`src/contexts/NotificationContext.tsx`) — badge do **sino** sincroniza com a lista.
- Tipos: `src/types/notification.ts` · Mock: `src/mock/notifications.mock.ts` · Estilos: `src/styles/notifications.css`
- Página: `src/pages/notifications/NotificationsCenterPage.tsx`

## Parte 10 — Integrações *(esta entrega)*
- KPIs, filtros por **categoria** e **status**, **cards** de conectores (NetSuite, ERP, e-mail, webhooks, BI, SSO) com metadados mock; **Testar conexão** simulado; bloco de **arquitetura alvo**.
- Tipos: `src/types/integration.ts` · Mock: `src/mock/integrations.mock.ts` · Estilos: `src/styles/integrations.css`
- Página: `src/pages/integrations/IntegrationsPage.tsx` · Rota só **administrador**.

## Parte 11 — Configurações *(esta entrega)*
- Formulário em seções: **políticas de compra**, **alertas por e-mail**, **ambiente**, **segurança da sessão**; **Salvar** e **Restaurar padrões** (estado local, sem API).
- Tipos: `src/types/portalSettings.ts` · Mock: `src/mock/portalSettings.mock.ts` · Estilos: `src/styles/settings.css`
- Página: `src/pages/settings/SettingsPage.tsx`

## Próximas sugeridas
- API real (`PUT /api/portal/settings`, `GET /api/integrations/status`, notificações em tempo real).
- Portar legado (`docs/MIGRATION.md`) e `client` REST tipado.
