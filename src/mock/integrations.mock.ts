import type { IntegrationConnector } from "@/types/integration";

export const CATEGORY_LABEL: Record<IntegrationConnector["categoria"], string> = {
  suite: "Suite / ERP cloud",
  erp: "ERP legado",
  comms: "Comunicação",
  data: "Dados & BI",
  identity: "Identidade",
};

export const STATUS_LABEL: Record<IntegrationConnector["status"], string> = {
  connected: "Conectado",
  degraded: "Degradado",
  disconnected: "Desconectado",
  planned: "Planejado",
};

export const MOCK_INTEGRATIONS: IntegrationConnector[] = [
  {
    id: "int-ns",
    nome: "Oracle NetSuite",
    categoria: "suite",
    descricao: "Pedidos, fornecedores, contratos e centros de custo — REST + SuiteScript.",
    status: "connected",
    ultimaSincronizacaoIso: "2026-03-21T07:42:00",
    proximaJanela: "Batch a cada 15 min",
    ambiente: "Sandbox NS · BR01",
    versaoApi: "2024.2",
    endpointHint: "https://***.app.netsuite.com/...",
  },
  {
    id: "int-erp",
    nome: "ERP corporativo (SOAP)",
    categoria: "erp",
    descricao: "Estoque e alçadas — fila assíncrona com compensação.",
    status: "degraded",
    ultimaSincronizacaoIso: "2026-03-20T22:10:00",
    proximaJanela: "Retry em 2h",
    ambiente: "Homologação",
    versaoApi: "v3.1",
    endpointHint: "https://erp-interno.*** /soap",
  },
  {
    id: "int-mail",
    nome: "E-mail transacional (SMTP / Graph)",
    categoria: "comms",
    descricao: "Cobranças a fornecedores, alertas de SLA e digest operacional.",
    status: "connected",
    ultimaSincronizacaoIso: "2026-03-21T08:05:00",
    ambiente: "Microsoft 365",
    endpointHint: "smtp.*** / graph.microsoft.com",
  },
  {
    id: "int-webhook",
    nome: "Webhooks de saída",
    categoria: "data",
    descricao: "Eventos para fila corporativa (Kafka-ready).",
    status: "connected",
    ultimaSincronizacaoIso: "2026-03-21T08:00:00",
    ambiente: "Produção",
    endpointHint: "POST https://api-interna.***/hooks/certa",
  },
  {
    id: "int-bi",
    nome: "Data warehouse / BI",
    categoria: "data",
    descricao: "Exportação diária para lakehouse e dashboards executivos.",
    status: "planned",
    proximaJanela: "Go-live previsto T2",
    ambiente: "—",
  },
  {
    id: "int-sso",
    nome: "SSO (SAML / OIDC)",
    categoria: "identity",
    descricao: "Login corporativo e MFA federado.",
    status: "connected",
    ultimaSincronizacaoIso: "2026-03-15T14:00:00",
    ambiente: "Azure AD",
    endpointHint: "https://login.microsoftonline.com/***",
  },
];
