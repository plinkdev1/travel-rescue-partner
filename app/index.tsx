import { Redirect } from "expo-router";
import { useAppStore } from "../store/appStore";

export default function Index() {
  const done = useAppStore((s) => s.onboardingComplete);
  const token = useAppStore((s) => s.sessionToken);
  if (!done) return <Redirect href="/onboarding" />;
  if (!token) return <Redirect href="/signin" />;
  return <Redirect href="/queue" />;
}
