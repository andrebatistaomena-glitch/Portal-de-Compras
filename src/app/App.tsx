import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { AppRoutes } from "@/app/AppRoutes";
import "@/styles/certa-procurement.css";
/* Sidebar: importado aqui (não via @import no CSS) para o Vite resolver o caminho corretamente no Windows */
import "@/styles/sidebar-reference.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
