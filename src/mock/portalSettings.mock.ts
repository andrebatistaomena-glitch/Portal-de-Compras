import type { PortalSettingsSnapshot } from "@/types/portalSettings";

export const DEFAULT_PORTAL_SETTINGS: PortalSettingsSnapshot = {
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
    nomeExibicao: "Certa Procurement — Demonstração",
    identificador: "certa-proc-demo-br",
    fuso: "America/Sao_Paulo",
  },
  seguranca: {
    sessaoMinutos: 480,
    exigirMfaComprador: false,
  },
};
