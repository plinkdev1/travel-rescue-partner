import { useEffect } from "react";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../lib/auth";
import { ThemeProvider } from "../lib/theme";
import { installWebHead } from "../lib/webBootstrap";

/**
 * The app's frame: the session (which also connects the app to the backend),
 * the brand's theme, and the navigator. Which screens need a signed-in account
 * is decided one level down, in `app/(work)/_layout.tsx`.
 */
export default function RootLayout() {
  useEffect(() => {
    installWebHead();
  }, []);
  return (
    <AuthProvider>
      <ThemeProvider>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#FFFFFF" }, animation: "fade" }} />
        </SafeAreaProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
