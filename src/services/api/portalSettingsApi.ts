import type { PortalSettingsSnapshot } from "@/types/portalSettings";
import { apiJson } from "@/services/api/apiClient";

export async function fetchPortalSettings(): Promise<PortalSettingsSnapshot> {
  return apiJson<PortalSettingsSnapshot>("/api/portal-settings");
}

export async function savePortalSettings(payload: PortalSettingsSnapshot): Promise<void> {
  await apiJson("/api/portal-settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
