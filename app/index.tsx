import { Redirect } from "expo-router";
import { useAppStore } from "../store/appStore";

export default function Index() {
  const done = useAppStore((s) => s.onboardingComplete);
  return <Redirect href={done ? "/queue" : "/onboarding"} />;
}
