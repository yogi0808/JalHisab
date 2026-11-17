import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { initDatabase } from "@/db";

export default function RootLayout() {
  useEffect(() => {
    initDatabase().catch((err) => {
      console.error("Failed to initialize database:", err);
    });
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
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
    </>
  );
}
