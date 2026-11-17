import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { initDatabase } from "@/db";
import { useM3Colors } from "@/theme";
import { LanguageProvider } from "@/i18n";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const m3Colors = useM3Colors();

  useEffect(() => {
    initDatabase().catch((err) => {
      console.error("Failed to initialize database:", err);
    });
  }, []);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(m3Colors.background).catch(() => {});
  }, [m3Colors.background]);

  return (
    <LanguageProvider>
      <StatusBar style={isDark ? "light" : "dark"} animated />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: m3Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="customer/new"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="customer/[id]"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="customer/edit/[id]"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
      </Stack>
    </LanguageProvider>
  );
}
