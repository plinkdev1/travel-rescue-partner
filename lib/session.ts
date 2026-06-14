/**
 * Session-aware identity for the partner (agent) app. With a real auth session
 * token we resolve the agent via `auth.currentUser`; otherwise we fall back to the
 * seeded demo agent so the sandbox stays usable. Same shape either way.
 */
import { useQuery } from "convex/react";
import { api } from "./api";
import { useAppStore } from "../store/appStore";

export function useMe() {
  const token = useAppStore((s) => s.sessionToken);
  const viaSession = useQuery(api.auth.currentUser, token ? { token } : "skip");
  const demo = useQuery(api.users.getDemoAgent, {});
  if (token) return viaSession ?? null;
  return demo ?? null;
}
