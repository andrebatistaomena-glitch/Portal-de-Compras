import type { PortalUserStatus, UserRole } from "@/types/user";
import { labelRole, labelUserStatus } from "@/labels/portalUserLabels";

export function RoleBadge({ role }: { role: UserRole }) {
  const cls =
    role === "administrador"
      ? "cp-usrBadge cp-usrBadge--admin"
      : "cp-usrBadge cp-usrBadge--buyer";
  return <span className={cls}>{labelRole(role)}</span>;
}

export function UserStatusBadge({ status }: { status: PortalUserStatus }) {
  const cls =
    status === "ativo" ? "cp-usrBadge cp-usrBadge--ok" : "cp-usrBadge cp-usrBadge--off";
  return <span className={cls}>{labelUserStatus(status)}</span>;
}
