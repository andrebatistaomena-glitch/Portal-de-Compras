import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { RoleRoute } from "@/components/routing/RoleRoute";
import { AppShell } from "@/components/layout/AppShell";
import { LoginPage } from "@/pages/auth/LoginPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { RequisitionsPage } from "@/pages/requisitions/RequisitionsPage";
import { QuotationsPage } from "@/pages/quotations/QuotationsPage";
import { SuppliersPage } from "@/pages/suppliers/SuppliersPage";
import { OrdersPage } from "@/pages/orders/OrdersPage";
import { ContractsPage } from "@/pages/contracts/ContractsPage";
import { IndicatorsPage } from "@/pages/indicators/IndicatorsPage";
import ComprasMensais from "@/pages/ComprasMensais";
import { UsersPage } from "@/pages/users/UsersPage";
import { NotificationsCenterPage } from "@/pages/notifications/NotificationsCenterPage";
import { IntegrationsPage } from "@/pages/integrations/IntegrationsPage";
import { SettingsPage } from "@/pages/settings/SettingsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
      <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute children={<AppShell />} />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/compras-mensais" element={<ComprasMensais />} />
        <Route path="/requisicoes" element={<RequisitionsPage />} />
        <Route path="/cotacoes" element={<QuotationsPage />} />
        <Route path="/fornecedores" element={<SuppliersPage />} />
        <Route path="/pedidos" element={<OrdersPage />} />
        <Route path="/contratos" element={<ContractsPage />} />
        <Route path="/indicadores" element={<IndicatorsPage />} />
        <Route
          path="/usuarios"
          element={
            <RoleRoute roles={["administrador"]}>
              <UsersPage />
            </RoleRoute>
          }
        />
        <Route path="/notificacoes" element={<NotificationsCenterPage />} />
        <Route
          path="/integracoes"
          element={
            <RoleRoute roles={["administrador"]}>
              <IntegrationsPage />
            </RoleRoute>
          }
        />
        <Route path="/configuracoes" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
