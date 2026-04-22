"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiKeyDialog } from "./api-key-dialog";

export type SessionStatus = "checking" | "locked" | "ready";

type SessionContextValue = {
  status: SessionStatus;
  maskedKey: string | null;
  refresh: () => Promise<void>;
  forget: () => Promise<void>;
  openKeyDialog: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionGate");
  return ctx;
}

export function SessionGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [voluntaryKeyDialog, setVoluntaryKeyDialog] = useState(false);

  const refresh = useCallback(async () => {
    setStatus("checking");
    try {
      const res = await fetch("/api/session", { credentials: "include" });
      const data = (await res.json()) as {
        authenticated?: boolean;
        maskedKey?: string;
      };
      if (data.authenticated && data.maskedKey) {
        setMaskedKey(data.maskedKey);
        setStatus("ready");
        setVoluntaryKeyDialog(false);
      } else {
        setMaskedKey(null);
        setStatus("locked");
        setVoluntaryKeyDialog(false);
      }
    } catch {
      setMaskedKey(null);
      setStatus("locked");
      setVoluntaryKeyDialog(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void refresh();
    });
  }, [refresh]);

  const forget = useCallback(async () => {
    await fetch("/api/session", { method: "DELETE", credentials: "include" });
    setMaskedKey(null);
    setStatus("locked");
    setVoluntaryKeyDialog(false);
  }, []);

  const openKeyDialog = useCallback(() => setVoluntaryKeyDialog(true), []);

  const dialogOpen = status === "locked" || voluntaryKeyDialog;
  const blocking = status === "locked";

  const onDialogOpenChange = useCallback(
    (open: boolean) => {
      if (!open && blocking) return;
      if (!open) setVoluntaryKeyDialog(false);
    },
    [blocking]
  );

  const onKeySuccess = useCallback(() => {
    setVoluntaryKeyDialog(false);
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ status, maskedKey, refresh, forget, openKeyDialog }),
    [status, maskedKey, refresh, forget, openKeyDialog]
  );

  return (
    <SessionContext.Provider value={value}>
      {children}
      <ApiKeyDialog
        open={dialogOpen}
        blocking={blocking}
        onOpenChange={onDialogOpenChange}
        onSuccess={onKeySuccess}
      />
    </SessionContext.Provider>
  );
}
