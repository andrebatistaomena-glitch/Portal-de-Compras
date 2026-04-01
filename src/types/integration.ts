/** Conectores e integrações — preparado para API / NetSuite */

export type IntegrationStatus =
  | "connected"
  | "degraded"
  | "disconnected"
  | "planned";

export type IntegrationCategory =
  | "suite"
  | "erp"
  | "comms"
  | "data"
  | "identity";

export interface IntegrationConnector {
  id: string;
  nome: string;
  categoria: IntegrationCategory;
  descricao: string;
  status: IntegrationStatus;
  /** ISO datetime da última sincronização bem-sucedida */
  ultimaSincronizacaoIso?: string;
  /** Texto livre — ex.: janela de batch */
  proximaJanela?: string;
  ambiente: string;
  versaoApi?: string;
  /** Endpoint mascarado para exibição */
  endpointHint?: string;
}
