/**
 * Where to send someone once they are signed in.
 *
 * Opening a screen while signed out remembers where the person was going
 * (`returnTo` in the app store) and sends them to `/signin`. After sign-in —
 * which may have gone through an e-mailed link that opened the app afresh — they
 * are taken there. Only paths inside the app are ever followed.
 */
import type { Href } from "expo-router";
import { useAppStore } from "../store/appStore";

/** An in-app path (`/job/abc`), or null for anything else (a full URL, `//host`, junk). */
export function safePath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 300) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (value === "/" || value.startsWith("/signin") || value.startsWith("/auth/") || value.startsWith("/onboarding")) return null;
  return value;
}

/** Remember where to come back to after signing in. */
export function rememberReturnTo(path: string | null | undefined): void {
  useAppStore.getState().setReturnTo(safePath(path));
}

/**
 * The place to go after signing in (and forget it). Without one, the app's
 * entry point decides — it knows which screen this person's work starts on.
 */
export function takeReturnTo(): Href {
  const { returnTo, setReturnTo } = useAppStore.getState();
  if (returnTo !== null) setReturnTo(null);
  return (safePath(returnTo) ?? "/") as Href;
}
