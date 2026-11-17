import { useM3Colors } from "@/theme";
import { makePhoneCall, openWhatsAppChat } from "@/utils/communication";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface QuickActionsProps {
  phone?: string | null;
  name: string;
}

export function QuickActions({ phone, name }: QuickActionsProps) {
  const m3Colors = useM3Colors();

  return (
    <View
      style={[
        styles.callWhatsAppTray,
        { borderTopColor: m3Colors.outlineVariant },
      ]}
    >
      <TouchableOpacity
        style={[styles.commButton, { backgroundColor: m3Colors.primary }]}
        activeOpacity={0.8}
        onPress={() => makePhoneCall(phone)}
      >
        <SymbolView
          name={{ ios: "phone.fill", android: "call", web: "call" }}
          size={18}
          tintColor={m3Colors.onPrimary}
        />
        <Text style={[styles.commButtonText, { color: m3Colors.onPrimary }]}>
          Call Customer
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.commButton, styles.whatsAppCommButton]}
        activeOpacity={0.8}
        onPress={() => openWhatsAppChat(phone, name)}
      >
        <SymbolView
          name={{ ios: "message.fill", android: "chat", web: "chat" }}
          size={18}
          tintColor="#FFFFFF"
        />
        <Text style={[styles.commButtonText, { color: "#FFFFFF" }]}>
          WhatsApp
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  callWhatsAppTray: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  commButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: 10,
    gap: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  commButtonText: {
    fontWeight: "700",
    fontSize: 14,
  },
  whatsAppCommButton: {
    backgroundColor: "#25D366",
  },
});

export default QuickActions;
