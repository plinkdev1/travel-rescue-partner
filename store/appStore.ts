/**
 * Preferences kept on this device: onboarding seen, navigation app, language,
 * and where to go after signing in. The session itself is NOT here — it belongs
 * to the sign-in provider (lib/auth.tsx).
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { APP } from "../lib/app";

type AppState = {
  onboardingComplete: boolean;
  setOnboardingComplete: (v: boolean) => void;
  mapsProvider: "google" | "waze";
  setMapsProvider: (p: "google" | "waze") => void;
  locale: string;
  setLocale: (l: string) => void;
  /** An in-app path to open once signed in (lib/nav.ts). */
  returnTo: string | null;
  setReturnTo: (path: string | null) => void;
};

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      onboardingComplete: false,
      setOnboardingComplete: (v) => set({ onboardingComplete: v }),
      mapsProvider: "google",
      setMapsProvider: (p) => set({ mapsProvider: p }),
      locale: "en",
      setLocale: (l) => set({ locale: l }),
      returnTo: null,
      setReturnTo: (path) => set({ returnTo: path }),
    }),
    {
      name: `rebound-${APP.key}`,
      version: 2,
      // Version 1 kept a session token here. It is dropped: sessions now live with
      // the sign-in provider, and the old token opens nothing.
      migrate: (persisted) => {
        const { sessionToken: _dropped, ...rest } = (persisted ?? {}) as Record<string, unknown>;
        return rest as AppState;
      },
      storage: createJSONStorage(() => (typeof window !== "undefined" && window.localStorage ? window.localStorage : (memory() as Storage))),
    },
  ),
);
