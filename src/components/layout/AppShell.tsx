import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";

export function AppShell() {
  return (
    <div className="cp-layoutRoot">
      <AppSidebar />
      <div className="cp-main">
        <AppHeader />
        <main className="cp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
