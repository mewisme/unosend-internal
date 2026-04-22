import { create } from "zustand";

/**
 * Ephemeral UI state only. Do not persist: compose drafts and secrets must not
 * live in localStorage/sessionStorage (see product requirements).
 */
export type MainTab = "compose" | "preview" | "react-email" | "dev";

export type ContentMode = "raw" | "react-email";

type DevDiag = { at: string; request: unknown; response: unknown; ms: number } | null;

type UIStore = {
  mainTab: MainTab;
  contentMode: ContentMode;
  lastDevDiag: DevDiag;
  setMainTab: (t: MainTab) => void;
  setContentMode: (m: ContentMode) => void;
  setDevDiag: (diag: DevDiag) => void;
};

export const useUIStore = create<UIStore>((set) => ({
  mainTab: "compose",
  contentMode: "raw",
  lastDevDiag: null,
  setMainTab: (mainTab) => set({ mainTab }),
  setContentMode: (contentMode) => set({ contentMode }),
  setDevDiag: (lastDevDiag) => set({ lastDevDiag }),
}));
