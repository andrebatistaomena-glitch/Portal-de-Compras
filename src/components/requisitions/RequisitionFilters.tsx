import type { RequisitionStatus } from "@/types/requisition";
import { labelStatus } from "@/labels/requisitionLabels";

const ALL_STATUSES: RequisitionStatus[] = [
  "aberta",
  "em_analise",
  "em_cotacao",
  "aprovada",
  "pedido_emitido",
  "aguardando_entrega",
  "concluida",
  "cancelada",
];

export interface RequisitionFilterState {
  busca: string;
  status: RequisitionStatus | "";
  categoria: string;
  comprador: string;
}

export function RequisitionFilters({
  value,
  onChange,
  categorias,
  compradores,
}: {
  value: RequisitionFilterState;
  onChange: (next: RequisitionFilterState) => void;
  categorias: string[];
  compradores: string[];
}) {
  function patch<K extends keyof RequisitionFilterState>(key: K, v: RequisitionFilterState[K]) {
    onChange({ ...value, [key]: v });
  }

  return (
    <div className="cp-reqFilters">
      <div className="cp-reqFiltersGrid">
        <label className="cp-reqField">
          <span>Busca</span>
          <input
            type="search"
            className="cp-input cp-input--sm"
            placeholder="Número, descrição, solicitante..."
            value={value.busca}
            onChange={(e) => patch("busca", e.target.value)}
          />
        </label>
        <label className="cp-reqField">
          <span>Status</span>
          <select
            className="cp-input cp-input--sm"
            value={value.status}
            onChange={(e) => patch("status", e.target.value as RequisitionStatus | "")}
          >
            <option value="">Todos</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {labelStatus(s)}
              </option>
            ))}
          </select>
        </label>
        <label className="cp-reqField">
          <span>Categoria</span>
          <select
            className="cp-input cp-input--sm"
            value={value.categoria}
            onChange={(e) => patch("categoria", e.target.value)}
          >
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="cp-reqField">
          <span>Comprador</span>
          <select
            className="cp-input cp-input--sm"
            value={value.comprador}
            onChange={(e) => patch("comprador", e.target.value)}
          >
            <option value="">Todos</option>
            {compradores.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
