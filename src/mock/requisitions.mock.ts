import type { RequisitionDetail, RequisitionStatus } from "@/types/requisition";

const STATUS_LABEL: Record<RequisitionStatus, string> = {
  aberta: "Aberta",
  em_analise: "Em análise",
  em_cotacao: "Em cotação",
  aprovada: "Aprovada",
  pedido_emitido: "Pedido emitido",
  aguardando_entrega: "Aguardando entrega",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export function labelStatus(s: RequisitionStatus): string {
  return STATUS_LABEL[s];
}

function detail(
  base: Omit<RequisitionDetail, "comentarios" | "auditoria">,
): RequisitionDetail {
  return {
    ...base,
    comentarios: [
      {
        id: `${base.id}-c1`,
        autor: "Compras",
        texto: "Fornecedor sugerido em análise de mercado.",
        data: `${base.dataSolicitacao}T10:20:00`,
      },
      {
        id: `${base.id}-c2`,
        autor: base.compradorNome,
        texto: "Aguardando retorno de cotação.",
        data: `${base.dataSolicitacao}T14:05:00`,
      },
    ],
    auditoria: [
      {
        id: `${base.id}-a1`,
        tipo: "Criação",
        usuario: base.solicitante,
        data: `${base.dataSolicitacao}T09:00:00`,
        detalhe: "Requisição registrada no portal.",
      },
      {
        id: `${base.id}-a2`,
        tipo: "Atualização",
        usuario: base.compradorNome,
        data: `${base.dataSolicitacao}T11:30:00`,
        detalhe: `Status alterado para ${STATUS_LABEL[base.status]}.`,
      },
    ],
  };
}

/** Lista mock — substituir por GET /api/requisitions */
export const MOCK_REQUISITIONS: RequisitionDetail[] = [
  detail({
    id: "r1",
    numero: "REQ-2026-0892",
    solicitante: "Carla Nunes",
    centroCusto: "CC-IND-04",
    categoria: "MRO",
    descricaoItem: "Peças de desgaste para linha de embalagem",
    quantidade: 24,
    unidade: "UN",
    urgencia: "alta",
    dataSolicitacao: "2026-03-18",
    status: "em_cotacao",
    compradorNome: "Ricardo Mendes",
    observacoes: "Priorizar fornecedor homologado.",
    anexosCount: 2,
  }),
  detail({
    id: "r2",
    numero: "REQ-2026-0888",
    solicitante: "Paulo Ribeiro",
    centroCusto: "CC-TI-01",
    categoria: "TI / Software",
    descricaoItem: "Licenças anuais de antivírus corporativo",
    quantidade: 450,
    unidade: "licença",
    urgencia: "normal",
    dataSolicitacao: "2026-03-17",
    status: "em_analise",
    compradorNome: "Marina Alves",
    anexosCount: 1,
  }),
  detail({
    id: "r3",
    numero: "REQ-2026-0875",
    solicitante: "Fernanda Costa",
    centroCusto: "CC-RH-02",
    categoria: "Serviços",
    descricaoItem: "Treinamento LGPD presencial (2 turmas)",
    quantidade: 2,
    unidade: "turma",
    urgencia: "normal",
    dataSolicitacao: "2026-03-15",
    status: "aprovada",
    compradorNome: "Ricardo Mendes",
    anexosCount: 0,
  }),
  detail({
    id: "r4",
    numero: "REQ-2026-0861",
    solicitante: "Lucas Prado",
    centroCusto: "CC-OPS-07",
    categoria: "Matéria-prima",
    descricaoItem: "Resina industrial tipo A — lote mínimo aplicável",
    quantidade: 12000,
    unidade: "kg",
    urgencia: "critica",
    dataSolicitacao: "2026-03-12",
    status: "aguardando_entrega",
    compradorNome: "Marina Alves",
    observacoes: "Entrega programada para linha 3.",
    anexosCount: 3,
  }),
  detail({
    id: "r5",
    numero: "REQ-2026-0854",
    solicitante: "Amanda Freitas",
    centroCusto: "CC-MKT-03",
    categoria: "Marketing",
    descricaoItem: "Brindes institucionais — evento Abril",
    quantidade: 800,
    unidade: "UN",
    urgencia: "alta",
    dataSolicitacao: "2026-03-10",
    status: "pedido_emitido",
    compradorNome: "Ricardo Mendes",
    anexosCount: 1,
  }),
  detail({
    id: "r6",
    numero: "REQ-2026-0840",
    solicitante: "Henrique Dias",
    centroCusto: "CC-IND-04",
    categoria: "MRO",
    descricaoItem: "Sensores de proximidade — substituição preventiva",
    quantidade: 18,
    unidade: "UN",
    urgencia: "normal",
    dataSolicitacao: "2026-03-08",
    status: "concluida",
    compradorNome: "Marina Alves",
    anexosCount: 2,
  }),
  detail({
    id: "r7",
    numero: "REQ-2026-0833",
    solicitante: "Juliana Melo",
    centroCusto: "CC-FIN-01",
    categoria: "Serviços",
    descricaoItem: "Auditoria externa trimestral",
    quantidade: 1,
    unidade: "serviço",
    urgencia: "normal",
    dataSolicitacao: "2026-03-05",
    status: "cancelada",
    compradorNome: "Marina Alves",
    observacoes: "Cancelado por mudança de escopo.",
    anexosCount: 0,
  }),
  detail({
    id: "r8",
    numero: "REQ-2026-0901",
    solicitante: "Otávio Lima",
    centroCusto: "CC-LOG-05",
    categoria: "Logística",
    descricaoItem: "Pallets novos — padrão exportação",
    quantidade: 400,
    unidade: "UN",
    urgencia: "normal",
    dataSolicitacao: "2026-03-19",
    status: "aberta",
    compradorNome: "Ricardo Mendes",
    anexosCount: 0,
  }),
];

export const CATEGORIAS_FILTRO = Array.from(
  new Set(MOCK_REQUISITIONS.map((r) => r.categoria)),
).sort();

export const COMPRADORES_FILTRO = Array.from(
  new Set(MOCK_REQUISITIONS.map((r) => r.compradorNome)),
).sort();
