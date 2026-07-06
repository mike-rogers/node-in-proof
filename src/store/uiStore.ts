import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Basis } from "../model/types";

// Per ARCHITECTURE.md §6.1: "localStorage only for theme/basis." Everything
// else (mastery, attempts, review queue, ...) is Dexie/IndexedDB, landing
// in M3.

interface UiState {
  basis: Basis;
  setBasis: (basis: Basis) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      basis: "historical",
      setBasis: (basis) => set({ basis }),
    }),
    { name: "physics-tree:ui" }
  )
);
