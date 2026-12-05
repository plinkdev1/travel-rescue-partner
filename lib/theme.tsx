/**
 * Self-contained theme for the standalone Partner repo (vendored from
 * @rebound/ui — the satellites consume the published package once it ships).
 * Reads the tenant's branding from Convex so the agent app is white-labelled too.
 */
import React, { createContext, useContext, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "./api";

export const baseColors = {
  brand: { primary: "#FF5A1F", primaryPressed: "#E2480F", cta: "#141414", onPrimary: "#FFFFFF" },
  accent: { plum: "#2A2420", plumOnLavTile: "#FFE4D6" },
  surface: { lavender: "#FFF1E9", page: "#FFFFFF", muted: "#F1F0EC" },
  text: { ink: "#141414", secondary: "#6B6862" },
  success: { text: "#1E8A5F", pillBg: "#CDEFD8", pillText: "#0E7A43" },
  rating: { amber: "#F4A52A" },
};

export const typography = {
  fontFamily: { display: "Archivo", body: "Inter Tight" },
  scale: {
    display: { size: 36, lineHeight: 40, weight: "900" },
    h1: { size: 30, lineHeight: 36, weight: "900" },
    h2: { size: 22, lineHeight: 28, weight: "800" },
    h3: { size: 18, lineHeight: 24, weight: "800" },
    bodyLg: { size: 17, lineHeight: 24, weight: "500" },
    body: { size: 16, lineHeight: 22, weight: "400" },
    bodySm: { size: 14, lineHeight: 20, weight: "400" },
    caption: { size: 13, lineHeight: 16, weight: "500" },
    button: { size: 16, lineHeight: 20, weight: "700" },
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, gutter: 20 };
export const radii = { pill: 999, card: 20, tile: 16, sheet: 24 };
export const elevation = {
  card: { shadowColor: "#141414", shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
};

export type ResolvedTheme = {
  colors: typeof baseColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radii: typeof radii;
  elevation: typeof elevation;
  buttonStyle: "pill" | "rounded" | "square";
  buttonRadius: number;
};

/** The tenant's overrides, as `tenants.getTheme` returns them. */
type TenantTheme = { tokens?: Record<string, string>; buttonStyle?: "pill" | "rounded" | "square" } | null;

function resolveTheme(theme: TenantTheme): ResolvedTheme {
  const colors: Record<string, Record<string, string>> = JSON.parse(JSON.stringify(baseColors));
  for (const [key, value] of Object.entries(theme?.tokens ?? {})) {
    const [group, token] = key.split("/");
    if (colors[group] && token in colors[group]) colors[group][token] = value;
  }
  const buttonStyle = theme?.buttonStyle ?? "pill";
  const buttonRadius = buttonStyle === "pill" ? radii.pill : buttonStyle === "rounded" ? radii.tile : 6;
  return { colors: colors as typeof baseColors, typography, spacing, radii, elevation, buttonStyle, buttonRadius };
}

const defaultTheme = resolveTheme(null);
const ThemeContext = createContext<{ theme: ResolvedTheme; brandName: string }>({ theme: defaultTheme, brandName: "Travel Rescue" });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const data = useQuery(api.tenants.getTheme, {});
  const theme = useMemo(() => (data?.theme ? resolveTheme(data.theme) : defaultTheme), [data]);
  const value = useMemo(() => ({ theme, brandName: data?.brandName ?? "Travel Rescue" }), [theme, data]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext).theme;
export const useBrand = () => useContext(ThemeContext).brandName;
