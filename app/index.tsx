import { Redirect } from "expo-router";
import { LoadingScreen } from "../components/Gate";
import { homeFor } from "../lib/app";
import { useSession } from "../lib/auth";
import { useAppStore } from "../store/appStore";

/** The app's entry point: the introduction once, then sign-in, then this person's first screen. */
export default function Index() {
  const introduced = useAppStore((s) => s.onboardingComplete);
  const session = useSession();
  if (!introduced) return <Redirect href="/onboarding" />;
  if (session.status === "loading") return <LoadingScreen />;
  if (session.status === "signedOut") return <Redirect href="/signin" />;
  return <Redirect href={homeFor(session.user)} />;
}
