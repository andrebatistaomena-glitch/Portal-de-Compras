/** Notificações do portal */

export type NotificationKind =
  | "contrato"
  | "pedido"
  | "requisicao"
  | "cotacao"
  | "fornecedor";

export type NotificationSeverity = "info" | "warning" | "danger";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  titulo: string;
  descricao: string;
  severity: NotificationSeverity;
  /** ISO datetime */
  dataHora: string;
  lida: boolean;
  /** Rota sugerida (opcional) */
  linkTo?: string;
}
