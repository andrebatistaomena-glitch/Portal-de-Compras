import type { Contract, RenewalDecision } from "@/types/contract";
import { ALERTA_RENOVACAO_DIAS, labelRenewalDecision } from "@/labels/contractLabels";
import { ContractStatusBadge } from "@/components/contracts/ContractBadges";
import { formatBRL } from "@/utils/format";

export function ContractDrawer({
  open,
  contract,
  onClose,
  decisaoAtual,
  onDecisao,
}: {
  open: boolean;
  contract: Contract | null;
  decisaoAtual: RenewalDecision;
  onClose: () => void;
  onDecisao: (d: RenewalDecision) => void;
}) {
  if (!open || !contract) return null;

  const naJanela =
    contract.diasAteFim >= 0 && contract.diasAteFim <= ALERTA_RENOVACAO_DIAS;

  return (
    <>
      <button type="button" className="cp-ctScrim" aria-label="Fechar" onClick={onClose} />
      <aside className="cp-ctDrawer" role="dialog" aria-modal="true">
        <header className="cp-ctDrawerHead">
          <div>
            <p className="cp-ctDrawerKicker">Contrato</p>
            <h2 className="cp-ctDrawerTitle">{contract.numero}</h2>
            <p className="cp-ctDrawerSub">{contract.fornecedorNome}</p>
          </div>
          <button type="button" className="cp-ctDrawerClose" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="cp-ctDrawerBody">
          {naJanela ? (
            <div className="cp-ctAlertBanner">
              <strong>Janela de alerta ({ALERTA_RENOVACAO_DIAS} dias)</strong>
              <p>
                Contrato com término em {new Date(contract.dataFim).toLocaleDateString("pt-BR")} (
                {contract.diasAteFim} dias). E-mail ao setor responsável pode ser disparado pela API;
                renovação deve ser avaliada.
              </p>
            </div>
          ) : null}

          <section className="cp-ctSection">
            <h3 className="cp-ctH3">Resumo</h3>
            <dl className="cp-ctDl">
              <div>
                <dt>Tipo</dt>
                <dd>{contract.tipo}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <ContractStatusBadge status={contract.status} />
                </dd>
              </div>
              <div className="cp-ctDlFull">
                <dt>Objeto</dt>
                <dd>{contract.objeto}</dd>
              </div>
              <div>
                <dt>Valor</dt>
                <dd>{formatBRL(contract.valor)}</dd>
              </div>
              <div>
                <dt>Início</dt>
                <dd>{new Date(contract.dataInicio).toLocaleDateString("pt-BR")}</dd>
              </div>
              <div>
                <dt>Fim</dt>
                <dd>{new Date(contract.dataFim).toLocaleDateString("pt-BR")}</dd>
              </div>
              <div>
                <dt>Responsável</dt>
                <dd>{contract.responsavel}</dd>
              </div>
              <div>
                <dt>Área</dt>
                <dd>{contract.area}</dd>
              </div>
              <div>
                <dt>Anexos</dt>
                <dd>{contract.anexosCount} arquivo(s)</dd>
              </div>
            </dl>
            {contract.observacoes ? (
              <p className="cp-ctObs">
                <strong>Observações:</strong> {contract.observacoes}
              </p>
            ) : null}
          </section>

          <section className="cp-ctSection">
            <h3 className="cp-ctH3">Renovação (simulado)</h3>
            <p className="cp-ctHint">
              Decisão atual: <strong>{labelRenewalDecision(decisaoAtual)}</strong>. Integração futura
              com workflow e e-mail corporativo.
            </p>
            <div className="cp-ctRenewGrid">
              <button
                type="button"
                className={`cp-ctRenewBtn ${decisaoAtual === "renovar" ? "cp-ctRenewBtn--on" : ""}`}
                onClick={() => onDecisao("renovar")}
              >
                Renovar
              </button>
              <button
                type="button"
                className={`cp-ctRenewBtn ${decisaoAtual === "nao_renovar" ? "cp-ctRenewBtn--on" : ""}`}
                onClick={() => onDecisao("nao_renovar")}
              >
                Não renovar
              </button>
              <button
                type="button"
                className={`cp-ctRenewBtn ${decisaoAtual === "em_analise" ? "cp-ctRenewBtn--on" : ""}`}
                onClick={() => onDecisao("em_analise")}
              >
                Em análise
              </button>
            </div>
            {contract.alertaEnviado ? (
              <p className="cp-ctMailNote">
                Notificação ao setor <strong>{contract.area}</strong> registrada (simulada) quando o
                contrato entrou na faixa de alerta.
              </p>
            ) : null}
          </section>
        </div>
      </aside>
    </>
  );
}
