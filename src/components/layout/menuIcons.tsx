import type { ReactElement, SVGProps } from "react";

/**
 * Ícones da sidebar — estilo Lucide (contorno, traço 2px), sem dependência npm.
 */
type IconProps = SVGProps<SVGSVGElement>;

function IconOutline({
  children,
  ...props
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="cp-menuIconSvg cp-menuIconSvg--outline"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

/** Dashboard — grade (Lucide layout-grid) */
function IconLayoutGrid(props: IconProps) {
  return (
    <IconOutline {...props}>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </IconOutline>
  );
}

/** Requisições — documento (Lucide file-text) */
function IconFileText(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </IconOutline>
  );
}

/** Cotações — balança (Lucide scale) */
function IconScale(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h18c0 4-1.5 7-4.5 9.7-2.5 2.2-5.5 2.5-9.5 2.5-4 0-7-.3-9.5-2.5C3.5 14 2 11 2 7Z" />
    </IconOutline>
  );
}

/** Fornecedores — duas pessoas (Lucide users) */
function IconUsers(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </IconOutline>
  );
}

/** Pedidos — caminhão (Heroicons outline) */
function IconTruck(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H20.25M3.375 14.25v-2.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v2.625m0 0h3.375m-3.375 0H9.75m-3.75 0 0 1.125c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H9.75v-1.5c0-.621-.504-1.125-1.125-1.125H6.375c-.621 0-1.125.504-1.125 1.125V9.75M8.25 21h7.5" />
    </IconOutline>
  );
}

/** Contratos — documento + check (Lucide file-check) */
function IconFileCheck(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="m9 15 2 2 4-4" />
    </IconOutline>
  );
}

/** Indicadores — barras (Lucide bar-chart-3) */
function IconBarChart3(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </IconOutline>
  );
}

/** Usuários — pessoa + engrenagem */
function IconUserCog(props: IconProps) {
  return (
    <IconOutline {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M6 21v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1" />
      <g transform="translate(13.5 13) scale(0.38)">
        <path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.37.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
        <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      </g>
    </IconOutline>
  );
}

/** Notificações — sino (Lucide bell) */
function IconBellNav(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </IconOutline>
  );
}

/** Integrações — plug (Lucide plug) */
function IconPlug(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M12 22v-5" />
      <path d="M9 8V2h6v6" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </IconOutline>
  );
}

/** Configurações — engrenagem (Lucide settings) */
function IconSettings(props: IconProps) {
  return (
    <IconOutline {...props}>
      <path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.37.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
      <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </IconOutline>
  );
}

const ICON_BY_ID: Record<string, (p: IconProps) => ReactElement> = {
  dashboard: IconLayoutGrid,
  requisicoes: IconFileText,
  cotacoes: IconScale,
  fornecedores: IconUsers,
  pedidos: IconTruck,
  contratos: IconFileCheck,
  indicadores: IconBarChart3,
  usuarios: IconUserCog,
  notificacoes: IconBellNav,
  integracoes: IconPlug,
  configuracoes: IconSettings,
};

export function NavIcon({ id }: { id: string }) {
  const Cmp = ICON_BY_ID[id] ?? IconLayoutGrid;
  return <Cmp />;
}

/** Header — sino */
export function IconBell() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="cp-menuIconSvg cp-menuIconSvg--outline"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={18}
      height={18}
      aria-hidden
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}
