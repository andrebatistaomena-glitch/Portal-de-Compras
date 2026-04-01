import type { Supplier } from "@/types/supplier";
import { PerformanceLetter, SupplierStatusBadge } from "@/components/suppliers/SupplierBadges";

export function SupplierDrawer({
  open,
  supplier,
  onClose,
}: {
  open: boolean;
  supplier: Supplier | null;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <>
      <button type="button" className="cp-supScrim" aria-label="Fechar" onClick={onClose} />
      <aside className="cp-supDrawer" role="dialog" aria-modal="true">
        <header className="cp-supDrawerHead">
          <div>
            <p className="cp-supDrawerKicker">Fornecedor</p>
            <h2 className="cp-supDrawerTitle">{supplier?.nomeFantasia ?? "—"}</h2>
            <p className="cp-supDrawerSub">{supplier?.razaoSocial}</p>
          </div>
          <button type="button" className="cp-supDrawerClose" onClick={onClose}>
            ×
          </button>
        </header>

        {supplier ? (
          <div className="cp-supDrawerBody">
            <section className="cp-supDrawerSection">
              <h3 className="cp-supDrawerH3">Cadastro</h3>
              <dl className="cp-supDl">
                <div>
                  <dt>CNPJ</dt>
                  <dd>{supplier.cnpj}</dd>
                </div>
                <div>
                  <dt>Categoria</dt>
                  <dd>{supplier.categoria}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <SupplierStatusBadge status={supplier.status} />
                  </dd>
                </div>
                <div>
                  <dt>Endereço</dt>
                  <dd>{supplier.endereco}</dd>
                </div>
              </dl>
            </section>

            <section className="cp-supDrawerSection">
              <h3 className="cp-supDrawerH3">Contato comercial</h3>
              <dl className="cp-supDl">
                <div>
                  <dt>Nome</dt>
                  <dd>{supplier.contatoComercial}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>
                    <a href={`mailto:${supplier.email}`} className="cp-supLink">
                      {supplier.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Telefone</dt>
                  <dd>{supplier.telefone}</dd>
                </div>
              </dl>
            </section>

            <section className="cp-supDrawerSection">
              <h3 className="cp-supDrawerH3">Indicadores (12 meses)</h3>
              <div className="cp-supMetricsGrid">
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Taxa de atraso</span>
                  <span className="cp-supMetricVal">{supplier.taxaAtrasoPct}%</span>
                </div>
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Lead time médio</span>
                  <span className="cp-supMetricVal">{supplier.leadTimeMedioDias} d</span>
                </div>
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Taxa de atendimento</span>
                  <span className="cp-supMetricVal">{supplier.taxaAtendimentoPct}%</span>
                </div>
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Prazo médio entrega</span>
                  <span className="cp-supMetricVal">{supplier.prazoMedioEntregaDias} d</span>
                </div>
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Performance</span>
                  <span className="cp-supMetricVal">
                    <PerformanceLetter tier={supplier.performance} />
                  </span>
                </div>
                <div className="cp-supMetricBox">
                  <span className="cp-supMetricLabel">Avaliação</span>
                  <span className="cp-supMetricVal">{supplier.avaliacao.toFixed(1)} / 5</span>
                </div>
              </div>
            </section>

            <section className="cp-supDrawerSection">
              <h3 className="cp-supDrawerH3">Vínculos (simulado)</h3>
              <ul className="cp-supLinks">
                <li>
                  <strong>{supplier.cotacoesParticipadas12m}</strong> cotações participadas
                </li>
                <li>
                  <strong>{supplier.pedidos12m}</strong> pedidos
                </li>
                <li>
                  <strong>{supplier.contratosAtivos}</strong> contratos ativos
                </li>
              </ul>
              <p className="cp-supNote">
                Histórico detalhado e documentos serão carregados via API / integração NetSuite.
              </p>
            </section>

            {supplier.observacoes ? (
              <section className="cp-supDrawerSection">
                <h3 className="cp-supDrawerH3">Observações</h3>
                <p className="cp-supObs">{supplier.observacoes}</p>
              </section>
            ) : null}
          </div>
        ) : null}
      </aside>
    </>
  );
}
