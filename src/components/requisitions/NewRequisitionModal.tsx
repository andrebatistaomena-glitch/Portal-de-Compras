/**
 * Modal inicial — persistência via POST /api/entities/requisitions (formulário completo em evolução).
 */
export function NewRequisitionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <>
      <button type="button" className="cp-modalScrim" aria-label="Fechar" onClick={onClose} />
      <div className="cp-modal" role="dialog" aria-modal="true" aria-labelledby="newReqTitle">
        <header className="cp-modalHead">
          <h2 id="newReqTitle">Nova requisição de compra</h2>
          <button type="button" className="cp-drawerClose" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="cp-modalBody">
          <p className="cp-modalText">
            O portal grava entidades no SQLite através da API. O formulário completo (itens, centro
            de custo, anexos e workflow) será ligado a <code>POST /api/entities/requisitions</code>.
          </p>
          <ul className="cp-modalList">
            <li>Validações e máscaras de centro de custo</li>
            <li>Upload de anexos com vínculo à requisição</li>
            <li>Regras de aprovação por faixa de valor</li>
          </ul>
          <button type="button" className="cp-btn cp-btn--secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </>
  );
}
