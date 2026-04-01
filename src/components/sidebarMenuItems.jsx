function IconDashboard() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />
    </svg>
  );
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20V6.5zm6 11.1 5 1.8V7.4L9 5.6v12zm-4 1 2-.7V5.4L5 6.1v12.5zm12-1.2 2-.8V5.4l-2 .7v11.5z" />
    </svg>
  );
}

function IconSuppliers() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M3 21V7l9-4 9 4v14h-7v-6h-4v6H3zm2-2h3v-6h8v6h3V8.3l-7-3.1-7 3.1V19z" />
    </svg>
  );
}

function IconFollowUp() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M12 1.75A10.25 10.25 0 1 0 22.25 12 10.26 10.26 0 0 0 12 1.75zm0 18.5A8.25 8.25 0 1 1 20.25 12 8.26 8.26 0 0 1 12 20.25zm.75-13.5h-1.5V12l4 2.4.75-1.23-3.25-1.92V6.75z" />
    </svg>
  );
}

function IconReports() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M6 2.75h9.5L21.25 8.5V21A1.25 1.25 0 0 1 20 22.25H6A1.25 1.25 0 0 1 4.75 21V4A1.25 1.25 0 0 1 6 2.75zm8.5 1.9V9h4.35L14.5 4.65zM6.75 20.25h12.5V10.75H13a.5.5 0 0 1-.5-.5V4.75H6.75v15.5zm2-9.5h8.5v1.5h-8.5v-1.5zm0 3.5h8.5v1.5h-8.5v-1.5zm0 3.5h5.5v1.5h-5.5v-1.5z" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="m19.14 12.94.04-.94-.04-.94 2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.32 7.32 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.49-.42h-3.84a.5.5 0 0 0-.49.42l-.36 2.54c-.57.22-1.11.53-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.67 8.84a.5.5 0 0 0 .12.64l2.03 1.58-.04.94.04.94-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.41 1.05.72 1.63.94l.36 2.54a.5.5 0 0 0 .49.42h3.84a.5.5 0 0 0 .49-.42l.36-2.54c.57-.22 1.12-.53 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5z" />
    </svg>
  );
}

function IconCart() {
  return (
    <svg viewBox="0 0 24 24" className="menuSvg" aria-hidden="true">
      <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
    </svg>
  );
}

export const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: <IconDashboard /> },
  { id: "cotacao", label: "Mapa de Cotação", icon: <IconMap /> },
  { id: "listaCotacoes", label: "Lista de Cotações", icon: <IconReports /> },
  { id: "comprasMensais", label: "Compras Mensais", icon: <IconCart /> },
  { id: "fornecedores", label: "Fornecedores", icon: <IconSuppliers /> },
  { id: "followup", label: "Follow-up", icon: <IconFollowUp /> },
  { id: "relatorios", label: "Relatórios", icon: <IconReports /> },
  { id: "config", label: "Configurações", icon: <IconSettings /> },
];

export const BUYER_MENU_IDS = new Set(["cotacao", "listaCotacoes", "comprasMensais"]);
