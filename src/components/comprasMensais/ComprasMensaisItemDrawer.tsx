import { useEffect } from "react";
import { toText } from "@/utils/comprasMensais";

export type ComprasRowLike = {
  codigo_do_item?: string;
  produto?: string;
  classificacao?: string;
  unida?: string;
  quantidade?: string;
  fornecedor?: string;
  previsao?: string;
  provisionamento?: string;
  valor?: string;
  frete?: string;
  valor_total?: string;
  status?: string;
};

type FieldKey = keyof ComprasRowLike;

const EDITABLE: { key: FieldKey; label: string }[] = [
  { key: "fornecedor", label: "Fornecedor" },
  { key: "previsao", label: "Previsão" },
  { key: "provisionamento", label: "Provisionamento" },
  { key: "valor", label: "Valor" },
  { key: "frete", label: "Frete" },
];

type Props = {
  open: boolean;
  row: ComprasRowLike | null;
  onClose: () => void;
  onChange: (key: FieldKey, value: string) => void;
};

export function ComprasMensaisItemDrawer({ open, row, onClose, onChange }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !row) return null;

  return (
    <div
      className="cp-cmDrawerOverlay"
      role="presentation"
      onClick={onClose}
      aria-hidden={!open}
    >
      <aside
        className="cp-cmDrawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cp-cmDrawerTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cp-cmDrawerHeader">
          <h2 id="cp-cmDrawerTitle" className="cp-cmDrawerTitle">
            Detalhe do item
          </h2>
          <button type="button" className="cp-cmDrawerClose" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>

        <div className="cp-cmDrawerBody">
          <div className="cp-cmDrawerField cp-cmDrawerField--prod">
            <span className="cp-cmDrawerLabel">Descrição do produto</span>
            <p className="cp-cmDrawerProdText">{toText(row.produto) || "—"}</p>
          </div>

          <div className="cp-cmDrawerGrid">
            <div className="cp-cmDrawerField">
              <span className="cp-cmDrawerLabel">Código</span>
              <span className="cp-cmDrawerVal">{toText(row.codigo_do_item) || "—"}</span>
            </div>
            <div className="cp-cmDrawerField">
              <span className="cp-cmDrawerLabel">Classificação</span>
              <span className="cp-cmDrawerVal">{toText(row.classificacao) || "—"}</span>
            </div>
            <div className="cp-cmDrawerField">
              <span className="cp-cmDrawerLabel">Unidade</span>
              <span className="cp-cmDrawerVal">{toText(row.unida) || "—"}</span>
            </div>
            <div className="cp-cmDrawerField">
              <span className="cp-cmDrawerLabel">Quantidade</span>
              <span className="cp-cmDrawerVal">{toText(row.quantidade) || "—"}</span>
            </div>
            <div className="cp-cmDrawerField">
              <span className="cp-cmDrawerLabel">Total</span>
              <span className="cp-cmDrawerVal">{toText(row.valor_total) || "—"}</span>
            </div>
          </div>

          <p className="cp-cmDrawerHint">Edite valores abaixo; alterações refletem na tabela.</p>

          <div className="cp-cmDrawerEditGrid">
            {EDITABLE.map(({ key, label }) => (
              <label key={key} className="cp-cmDrawerEditField">
                <span className="cp-cmDrawerLabel">{label}</span>
                <input
                  type="text"
                  className="cp-cmDrawerInput"
                  value={toText(row[key])}
                  onChange={(e) => onChange(key, e.target.value)}
                />
              </label>
            ))}
            <label className="cp-cmDrawerEditField">
              <span className="cp-cmDrawerLabel">Status</span>
              <select
                className="cp-cmDrawerInput"
                value={row.status || "Pendente"}
                onChange={(e) => onChange("status", e.target.value)}
              >
                <option value="Pendente">Pendente</option>
                <option value="Em aprovação">Em aprovação</option>
                <option value="Comprado">Comprado</option>
              </select>
            </label>
          </div>
        </div>

        <div className="cp-cmDrawerFooter">
          <button type="button" className="cp-cmBtnGhost" onClick={onClose}>
            Fechar
          </button>
        </div>
      </aside>
    </div>
  );
}
