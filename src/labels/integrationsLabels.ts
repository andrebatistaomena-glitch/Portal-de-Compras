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
