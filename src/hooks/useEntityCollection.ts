import { useCallback, useEffect, useState } from "react";
import { deleteEntity, fetchEntities, saveEntity } from "@/services/api/entitiesApi";

export function useEntityCollection<T extends { id: string }>(collection: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEntities<T>(collection);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar dados.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [collection]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const upsert = useCallback(
    async (row: T) => {
      await saveEntity(collection, row);
      setItems((prev) => {
        const i = prev.findIndex((x) => x.id === row.id);
        if (i < 0) return [row, ...prev];
        const next = [...prev];
        next[i] = row;
        return next;
      });
    },
    [collection],
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteEntity(collection, id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    },
    [collection],
  );

  return { items, setItems, loading, error, refresh, upsert, remove };
}
