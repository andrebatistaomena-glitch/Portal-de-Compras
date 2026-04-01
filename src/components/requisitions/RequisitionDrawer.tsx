import type { RequisitionDetail } from "@/types/requisition";
import { RequisitionStatusBadge, UrgencyBadge } from "@/components/requisitions/RequisitionStatusBadge";
import { useNavigate } from "react-router-dom";

export function RequisitionDrawer({
  open,
  item,
  onClose,
}: {
  open: boolean;
  item: RequisitionDetail | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="cp-drawerScrim"
        aria-label="Fechar painel"
        onClick={onClose}
      />
      <aside className="cp-drawer" role="dialog" aria-modal="true" aria-labelledby="reqDrawerTitle">
        <header className="cp-drawerHead">
          <div>
            <p className="cp-drawerKicker">Requisição</p>
            <h2 id="reqDrawerTitle" className="cp-drawerTitle">
              {item?.numero ?? "—"}
            </h2>
            <p className="cp-drawerSub">{item?.descricaoItem}</p>
          </div>
          <button type="button" className="cp-drawerClose" onClick={onClose}>
            ×
          </button>
        </header>

        {item ? (
          <div className="cp-drawerBody">
            <section className="cp-drawerSection">
              <h3 className="cp-drawerH3">Resumo</h3>
              <dl className="cp-dl">
                <div>
                  <dt>Status</dt>
                  <dd>
                    <RequisitionStatusBadge status={item.status} />
                  </dd>
                </div>
                <div>
                  <dt>Urgência</dt>
                  <dd>
                    <UrgencyBadge level={item.urgencia} />
                  </dd>
                </div>
                <div>
                  <dt>Solicitante</dt>
                  <dd>{item.solicitante}</dd>
                </div>
                <div>
                  <dt>Centro de custo</dt>
                  <dd>{item.centroCusto}</dd>
                </div>
                <div>
                  <dt>Categoria</dt>
                  <dd>{item.categoria}</dd>
                </div>
                <div>
                  <dt>Quantidade</dt>
                  <dd>
                    {item.quantidade} {item.unidade}
                  </dd>
                </div>
                <div>
                  <dt>Data da solicitação</dt>
                  <dd>{new Date(item.dataSolicitacao).toLocaleDateString("pt-BR")}</dd>
                </div>
                <div>
                  <dt>Comprador</dt>
                  <dd>{item.compradorNome}</dd>
                </div>
                <div>
                  <dt>Anexos</dt>
                  <dd>{item.anexosCount} arquivo(s) — upload real via API futura</dd>
                </div>
              </dl>
              {item.observacoes ? (
                <div className="cp-drawerNote">
                  <strong>Observações</strong>
                  <p>{item.observacoes}</p>
                </div>
              ) : null}
            </section>

            <section className="cp-drawerSection">
              <h3 className="cp-drawerH3">Comentários internos</h3>
              <ul className="cp-commentList">
                {item.comentarios.map((c) => (
                  <li key={c.id} className="cp-commentItem">
                    <div className="cp-commentMeta">
                      <span className="cp-commentAuthor">{c.autor}</span>
                      <span className="cp-commentDate">
                        {new Date(c.data).toLocaleString("pt-BR")}
                      </span>
                    </div>
                    <p className="cp-commentText">{c.texto}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="cp-drawerSection">
              <h3 className="cp-drawerH3">Histórico / auditoria</h3>
              <ul className="cp-auditList">
                {item.auditoria.map((a) => (
                  <li key={a.id} className="cp-auditItem">
                    <span className="cp-auditBadge">{a.tipo}</span>
                    <div>
                      <p className="cp-auditLine">
                        <strong>{a.usuario}</strong> ·{" "}
                        {new Date(a.data).toLocaleString("pt-BR")}
                      </p>
                      <p className="cp-auditDetail">{a.detalhe}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="cp-drawerSection">
              <h3 className="cp-drawerH3">Ações</h3>
              <button
                type="button"
                className="cp-btn cp-btn--secondary"
                onClick={() => {
                  navigate(`/cotacoes?requisicaoNumero=${encodeURIComponent(item.numero)}`);
                  onClose();
                }}
              >
                Abrir mapa comparativo
              </button>
            </section>
          </div>
        ) : (
          <p className="cp-drawerEmpty">Selecione uma requisição na lista.</p>
        )}
      </aside>
    </>
  );
}
