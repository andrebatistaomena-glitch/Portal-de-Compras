import { useState } from "react";
import type { QuotationMapData } from "@/types/quotation";
import { totalPorFornecedor } from "@/utils/quotationTotals";
import { formatBRL } from "@/utils/format";
import {
  downloadQuotationComparisonXlsx,
  printQuotationComparisonView,
} from "@/utils/exportQuotationComparison";

export function QuotationComparison({ data }: { data: QuotationMapData }) {
  const [justificativa, setJustificativa] = useState(
    "Melhor equilíbrio entre preço total e prazo de entrega; condição de pagamento alinhada à política.",
  );
  const [vencedorId, setVencedorId] = useState(
    data.fornecedorRecomendadoId ?? data.fornecedores[0]?.id ?? "",
  );

  return (
    <div className="cp-qoCompare">
      {/* Só este bloco é impresso (ver @media print em quotations.css) */}
      <div className="cp-qoPrintArea">
      <div className="cp-qoCompareHead">
        <div className="cp-qoCompareHeadTop">
          <div>
            <h2 className="cp-qoCompareTitle">{data.numero}</h2>
            <p className="cp-qoCompareSub">
              Req. {data.requisicaoNumero} · {data.titulo}
            </p>
          </div>
          <div className="cp-qoCompareExport no-print">
            <button
              type="button"
              className="cp-qoExportBtn"
              title="Descarrega CSV (UTF-8) — abre diretamente no Microsoft Excel"
              onClick={() => downloadQuotationComparisonXlsx(data)}
            >
              Exportar Excel
            </button>
            <button
              type="button"
              className="cp-qoExportBtn cp-qoExportBtn--primary"
              onClick={() => printQuotationComparisonView()}
            >
              Imprimir comparativo
            </button>
          </div>
        </div>
        <div className="cp-qoHighlights">
          {data.melhorPrecoFornecedorId ? (
            <span className="cp-qoChip cp-qoChip--price">
              Melhor preço total:{" "}
              <strong>
                {
                  data.fornecedores.find((f) => f.id === data.melhorPrecoFornecedorId)
                    ?.nome
                }
              </strong>
            </span>
          ) : null}
          {data.melhorPrazoFornecedorId ? (
            <span className="cp-qoChip cp-qoChip--time">
              Melhor prazo:{" "}
              <strong>
                {
                  data.fornecedores.find((f) => f.id === data.melhorPrazoFornecedorId)
                    ?.nome
                }
              </strong>
            </span>
          ) : null}
          {data.fornecedorRecomendadoId ? (
            <span className="cp-qoChip cp-qoChip--rec">
              Recomendado:{" "}
              <strong>
                {
                  data.fornecedores.find((f) => f.id === data.fornecedorRecomendadoId)
                    ?.nome
                }
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      <div className="cp-qoMatrixWrap">
        <table className="cp-qoMatrix">
          <thead>
            <tr>
              <th className="cp-qoMatrixSticky">Item</th>
              <th>Qtd</th>
              {data.fornecedores.map((f) => (
                <th key={f.id} className="cp-qoMatrixSupplier">
                  <span className="cp-qoMatrixSupplierName">{f.nome}</span>
                  <span className="cp-qoMatrixSupplierMeta">
                    {f.condicaoPagamento} · {f.prazoEntregaDias} dias ·{" "}
                    {f.freteTipo === "fob"
                      ? `FOB ${formatBRL(f.freteValor ?? 0)}`
                      : "CIF (incluso)"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.itens.map((item) => (
              <tr key={item.id}>
                <td className="cp-qoMatrixSticky">
                  <span className="cp-qoItemDesc">{item.descricao}</span>
                </td>
                <td>
                  {item.quantidade} {item.unidade}
                </td>
                {data.fornecedores.map((f) => {
                  const l = item.lances.find((x) => x.fornecedorId === f.id);
                  const unit = l?.precoUnitario ?? 0;
                  const lineTotal = unit * item.quantidade;
                  const best = l?.melhorPrecoLinha;
                  return (
                    <td key={f.id}>
                      <div className={`cp-qoCell ${best ? "cp-qoCell--best" : ""}`}>
                        <span className="cp-qoUnit">{formatBRL(unit)}</span>
                        <span className="cp-qoLineTot">Linha: {formatBRL(lineTotal)}</span>
                        {best ? <span className="cp-qoBestTag">Melhor</span> : null}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="cp-qoMatrixTotal">
              <td className="cp-qoMatrixSticky" colSpan={2}>
                <strong>Total geral (com frete FOB)</strong>
              </td>
              {data.fornecedores.map((f) => {
                const t = totalPorFornecedor(data, f.id);
                const bestPrice = f.id === data.melhorPrecoFornecedorId;
                return (
                  <td key={f.id}>
                    <div
                      className={`cp-qoCell cp-qoCellTotal ${bestPrice ? "cp-qoCell--bestPrice" : ""}`}
                    >
                      {formatBRL(t)}
                      {bestPrice ? <span className="cp-qoBestTag">Menor total</span> : null}
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr className="cp-qoMatrixPrazo">
              <td className="cp-qoMatrixSticky" colSpan={2}>
                Prazo prometido (dias)
              </td>
              {data.fornecedores.map((f) => {
                const best = f.id === data.melhorPrazoFornecedorId;
                return (
                  <td key={f.id}>
                    <div className={`cp-qoCell ${best ? "cp-qoCell--bestPrazo" : ""}`}>
                      {f.prazoEntregaDias}
                      {best ? <span className="cp-qoBestTag">Melhor</span> : null}
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr className="cp-qoMatrixPrazo">
              <td className="cp-qoMatrixSticky" colSpan={2}>
                Frete
              </td>
              {data.fornecedores.map((f) => (
                <td key={f.id}>
                  <div className="cp-qoCell">
                    {f.freteTipo === "fob" ? `FOB ${formatBRL(f.freteValor ?? 0)}` : "CIF (incluso)"}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      </div>

      <section className="cp-qoDecision no-print">
        <h3 className="cp-qoDecisionTitle">Decisão (simulada)</h3>
        <p className="cp-qoDecisionHint no-print">
          Futuro: gravação em API + trilha de auditoria + integração NetSuite.
        </p>
        <label className="cp-qoField">
          <span>Fornecedor vencedor</span>
          <select
            className="cp-input cp-qoPrintSelect"
            value={vencedorId}
            onChange={(e) => setVencedorId(e.target.value)}
          >
            {data.fornecedores.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="cp-qoField">
          <span>Justificativa</span>
          <textarea
            className="cp-qoTextarea cp-qoPrintTextarea"
            rows={3}
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
          />
        </label>
        <div className="cp-qoDecisionActions no-print">
          <button type="button" className="cp-btn cp-btn--secondary" disabled>
            Registrar decisão (local)
          </button>
        </div>
      </section>
    </div>
  );
}
