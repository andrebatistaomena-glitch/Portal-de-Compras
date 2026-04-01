import type { PortalSettingsSnapshot } from "@/types/portalSettings";

export const PORTAL_SETTINGS_DEFAULTS: PortalSettingsSnapshot = {
  politicas: {
    slaRequisicaoHoras: 48,
    prazoCotacaoDias: 5,
    alertaRenovacaoContratoDias: 90,
  },
  alertas: {
    emailPedidosAtrasados: true,
    emailContratosRenovacao: true,
    digestDiario: false,
  },
  ambiente: {
    nomeExibicao: "Certa Procurement",
    identificador: "certa-procurement",
    fuso: "America/Sao_Paulo",
  },
  seguranca: {
    sessaoMinutos: 480,
    exigirMfaComprador: false,
  },
};
