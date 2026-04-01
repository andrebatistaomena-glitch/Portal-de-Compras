import type { PortalUser } from "@/types/user";
import { RoleBadge, UserStatusBadge } from "@/components/users/UserBadges";

export function UserDrawer({
  open,
  user,
  onClose,
}: {
  open: boolean;
  user: PortalUser | null;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <>
      <button type="button" className="cp-usrScrim" aria-label="Fechar" onClick={onClose} />
      <aside className="cp-usrDrawer" role="dialog" aria-modal="true">
        <header className="cp-usrDrawerHead">
          <div>
            <p className="cp-usrDrawerKicker">Usuário</p>
            <h2 className="cp-usrDrawerTitle">{user?.nome ?? "—"}</h2>
            <p className="cp-usrDrawerSub">{user?.email}</p>
          </div>
          <button type="button" className="cp-usrDrawerClose" onClick={onClose}>
            ×
          </button>
        </header>

        {user ? (
          <div className="cp-usrDrawerBody">
            <div className="cp-usrDrawerBadges">
              <RoleBadge role={user.perfil} />
              <UserStatusBadge status={user.status} />
            </div>
            <dl className="cp-usrDl">
              <div>
                <dt>Área</dt>
                <dd>{user.area}</dd>
              </div>
              <div>
                <dt>Telefone</dt>
                <dd>{user.telefone}</dd>
              </div>
              <div>
                <dt>Cadastro</dt>
                <dd>{new Date(user.dataCadastro).toLocaleDateString("pt-BR")}</dd>
              </div>
              <div>
                <dt>ID interno</dt>
                <dd className="cp-usrMono">{user.id}</dd>
              </div>
            </dl>
            <p className="cp-usrNote">
              Alterações avançadas podem usar <code>PATCH /api/portal-users/:id</code> (sessão
              admin). Integração AD/IAM fica fora deste módulo.
            </p>
            <div className="cp-usrDrawerActions">
              <button type="button" className="cp-btn cp-btn--ghost" disabled>
                Editar (UI em breve)
              </button>
              <button type="button" className="cp-btn cp-btn--primary" disabled>
                Redefinir senha (UI em breve)
              </button>
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
}
