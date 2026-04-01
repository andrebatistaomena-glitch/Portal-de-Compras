import { apiJson } from "@/services/api/apiClient";

export async function fetchEntities<T extends { id: string }>(collection: string): Promise<T[]> {
  return apiJson<T[]>(`/api/entities/${encodeURIComponent(collection)}`);
}

export async function saveEntity<T extends { id: string }>(collection: string, payload: T): Promise<void> {
  await apiJson(`/api/entities/${encodeURIComponent(collection)}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteEntity(collection: string, id: string): Promise<void> {
  await apiJson(`/api/entities/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
