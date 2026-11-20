/**
 * What makes this the partner app.
 *
 * The three provider apps (partner, driver, servicer) share one sign-in layer
 * and several screens — the same files, copied (see README, "Shared with the
 * other provider apps"). Everything that differs between the apps is in this
 * file, so the shared files never need editing per app.
 */
import type React from "react";
import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { api } from "./api";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type DemoRole = "agent" | "host" | "spot_owner" | "driver" | "servicer";

export const APP = {
  /** This app, as the backend names it. E-mailed links come back to its address. */
  key: "partner" as const,
  /** The e-mail sign-in functions whose links land on this app. */
  auth: api.auth.partner,
  /** Shown in the brand mark. */
  icon: "navigate" as IconName,
  /** Which brand colour the header wears. */
  tone: "primary" as "primary" | "accent",
  /** The permission this app's work needs. An account without it has nothing to do here. */
  permission: "orders:fulfil",
  /** Demo accounts the sign-in screen offers, where the deployment allows the demo. */
  demos: [
    { role: "agent", icon: "flash-outline" },
    { role: "host", icon: "home-outline" },
    { role: "spot_owner", icon: "business-outline" },
  ] as { role: DemoRole; icon: IconName }[],
  /** The tabs in the header, in order. */
  nav: [
    { key: "queue", route: "/queue", icon: "list", label: "Queue" },
    { key: "station", route: "/station", icon: "cube-outline", label: "Station" },
    { key: "earnings", route: "/earnings", icon: "wallet-outline", label: "Earnings" },
    { key: "settings", route: "/settings", icon: "person-outline", label: "Profile and settings" },
  ] as { key: string; route: Href; icon: IconName; label: string }[],
  /** Whether people here travel to an address (and so choose a navigation app). */
  navigates: true,
  /** Whether this app has the "rent to a walk-in" tool for people who run a rescue point. */
  walkIn: true,
};

/**
 * Where this person's work starts. A host's main tool is the walk-in screen;
 * everyone else starts at the job queue.
 */
export function homeFor(me: { roles: readonly string[] }): Href {
  const worksJobs = me.roles.some((role) => role === "agent" || role === "spot_owner");
  return me.roles.includes("host") && !worksJobs ? "/walkin" : "/queue";
}

/** The screen a notification opens, from the data it carries (null: it opens nothing). */
export function notificationTarget(data: Record<string, unknown>): Href | null {
  return typeof data.reservationId === "string" ? (`/job/${data.reservationId}` as Href) : null;
}
