import { useState } from "react";
import type { PurchaseOrderFollowUp } from "@/types/orderFollowUp";

function buildAssunto(p: PurchaseOrderFollowUp): string {
  return `Cobrança de entrega — Pedido ${p.numero} (${p.requisicaoNumero})`;
}

function buildCorpo(p: PurchaseOrderFollowUp): string {
  return `Prezados,\n\nReferente ao pedido ${p.numero}, vinculado à requisição ${p.requisicaoNumero}, com prazo prometido em ${new Date(p.prazoPrometido).toLocaleDateString("pt-BR")}, registramos atraso na entrega.\n\nSolicitamos retorno com nova data confirmada e plano de recuperação do atraso.\n\nAtenciosamente,\n${p.responsavel}\nCerta Procurement — Compras`;
}

export function CobrarFornecedorModal({
  open,
  order,
  onClose,
}: {
  open: boolean;
  order: PurchaseOrderFollowUp | null;
  onClose: () => void;
}) {
  const [enviado, setEnviado] = useState(false);

  if (!open || !order) return null;

  const assunto = buildAssunto(order);
  const corpo = buildCorpo(order);

  function handleEnviar() {
    setEnviado(true);
    /** Futuro: POST /api/notifications/email */
  }

  function handleClose() {
    setEnviado(false);
    onClose();
  }

  return (
    <>
      <button type="button" className="cp-ordModalScrim" aria-label="Fechar" onClick={handleClose} />
      <div className="cp-ordModal" role="dialog" aria-modal="true" aria-labelledby="cobrarTitle">
        <header className="cp-ordModalHead">
          <h2 id="cobrarTitle">Cobrar fornecedor (simulado)</h2>
          <button type="button" className="cp-ordModalClose" onClick={handleClose}>
            ×
          </button>
        </header>
        <div className="cp-ordModalBody">
          <p className="cp-ordModalLead">
            E-mail seria enviado para <strong>{order.emailFornecedor}</strong>. Integração real com SMTP /
            provedor corporativo na API.
          </p>
          <label className="cp-ordModalField">
            Assunto
            <input className="cp-ordModalInput" readOnly value={assunto} />
          </label>
          <label className="cp-ordModalField">
            Mensagem
            <textarea className="cp-ordModalTextarea" readOnly rows={10} value={corpo} />
          </label>
          {enviado ? (
            <div className="cp-ordModalSuccess">
              Cobrança registrada com sucesso (simulação). Em produção, o envio seria assíncrono e
              auditável.
            </div>
          ) : null}
          <div className="cp-ordModalActions">
            <button type="button" className="cp-btn cp-btn--ghost" onClick={handleClose}>
              Fechar
            </button>
            {!enviado ? (
              <button type="button" className="cp-btn cp-btn--primary" onClick={handleEnviar}>
                Simular envio de cobrança
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
