import { useTranslation } from "@/i18n";
import { useM3Colors } from "@/theme";
import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";

export default function TabLayout() {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: m3Colors.primary,
        tabBarInactiveTintColor: m3Colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: m3Colors.surfaceContainer,
          borderTopColor: m3Colors.outlineVariant,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{
                ios: "house.fill",
                android: "home",
                web: "home",
              }}
              size={size ?? 24}
              tintColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: t("tabs.customers"),
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{
                ios: "person.2.fill",
                android: "group",
                web: "group",
              }}
              size={size ?? 24}
              tintColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("tabs.history"),
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{
                ios: "clock.arrow.circlepath",
                android: "history",
                web: "history",
              }}
              size={size ?? 24}
              tintColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: t("tabs.analytics"),
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{
                ios: "chart.bar.fill",
                android: "bar_chart",
                web: "bar_chart",
              }}
              size={size ?? 24}
              tintColor={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
