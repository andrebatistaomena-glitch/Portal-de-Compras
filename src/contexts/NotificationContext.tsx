import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppNotification } from "@/types/notification";
import { fetchEntities, saveEntity } from "@/services/api/entitiesApi";

interface NotificationContextValue {
  items: AppNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  refresh: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

const COLLECTION = "notifications";

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEntities<AppNotification>(COLLECTION);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar notificações.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const unreadCount = useMemo(() => items.filter((n) => !n.lida).length, [items]);

  const markAsRead = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, lida: true } : n));
      const updated = next.find((n) => n.id === id);
      if (updated) {
        void saveEntity(COLLECTION, updated).catch(() => refresh());
      }
      return next;
    });
  }, [refresh]);

  const markAllAsRead = useCallback(() => {
    setItems((prev) => {
      const next = prev.map((n) => ({ ...n, lida: true }));
      for (const n of next) {
        void saveEntity(COLLECTION, n).catch(() => refresh());
      }
      return next;
    });
  }, [refresh]);

  const value = useMemo(
    () => ({
      items,
      unreadCount,
      loading,
      error,
      markAsRead,
      markAllAsRead,
      refresh,
    }),
    [items, unreadCount, loading, error, markAsRead, markAllAsRead, refresh],
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications deve estar dentro de NotificationProvider");
  }
  return ctx;
}
