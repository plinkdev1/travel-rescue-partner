import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type AppState = {
  onboardingComplete: boolean;
  setOnboardingComplete: (v: boolean) => void;
  mapsProvider: "google" | "waze";
  setMapsProvider: (p: "google" | "waze") => void;
  locale: string;
  setLocale: (l: string) => void;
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
    }),
    {
      name: "rebound-partner",
      storage: createJSONStorage(() => (typeof window !== "undefined" && window.localStorage ? window.localStorage : (memory() as Storage))),
    },
  ),
);
