"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  appendScore,
  getServerUserSnapshot,
  getUserSnapshot,
  subscribeUser,
  writeUser,
  type SavedScore,
  type SessionUser,
} from "@/lib/session";

type SessionContextValue = {
  /** null = invitado (también durante el primer render / hidratación). */
  user: SessionUser | null;
  login: (user: SessionUser | null) => void;
  signOut: () => void;
  saveScore: (entry: Omit<SavedScore, "at">) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Servidor y primer render del cliente usan null → sin errores de hidratación.
  const user = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getServerUserSnapshot,
  );

  const login = useCallback((u: SessionUser | null) => writeUser(u), []);
  const signOut = useCallback(() => writeUser(null), []);
  const saveScore = useCallback(
    (entry: Omit<SavedScore, "at">) => appendScore(entry),
    [],
  );

  const value = useMemo(
    () => ({ user, login, signOut, saveScore }),
    [user, login, signOut, saveScore],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de <SessionProvider>");
  return ctx;
}
