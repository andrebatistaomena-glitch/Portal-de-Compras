/** Parâmetros do portal — mock até persistência via API */

export interface PortalPolicyBlock {
  slaRequisicaoHoras: number;
  prazoCotacaoDias: number;
  alertaRenovacaoContratoDias: number;
}

export interface PortalAlertPrefs {
  emailPedidosAtrasados: boolean;
  emailContratosRenovacao: boolean;
  digestDiario: boolean;
}

export interface PortalEnvironmentInfo {
  nomeExibicao: string;
  identificador: string;
  fuso: string;
}

export interface PortalSecurityPrefs {
  sessaoMinutos: number;
  exigirMfaComprador: boolean;
}

export interface PortalSettingsSnapshot {
  politicas: PortalPolicyBlock;
  alertas: PortalAlertPrefs;
  ambiente: PortalEnvironmentInfo;
  seguranca: PortalSecurityPrefs;
}
