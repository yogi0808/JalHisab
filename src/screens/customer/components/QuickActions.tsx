import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { makePhoneCall, openWhatsAppChat, sendWhatsAppBill } from "@/utils/communication";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface QuickActionsProps {
  phone?: string | null;
  name: string;
  bottleBalance?: number;
  outstandingBalance?: number;
  customerId?: number;
}

export function QuickActions({
  phone,
  name,
  bottleBalance = 0,
  outstandingBalance = 0,
  customerId,
}: QuickActionsProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  return (
    <View
      style={[
        styles.quickActionsContainer,
        { borderTopColor: m3Colors.outlineVariant },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: m3Colors.onSurfaceVariant }]}>
        {t('customer.quickActions')}
      </Text>

      {/* Row 1: Call & WhatsApp */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.commButton, { backgroundColor: m3Colors.primary }]}
          activeOpacity={0.8}
          onPress={() => makePhoneCall(phone, { language, t })}
        >
          <SymbolView
            name={{ ios: "phone.fill", android: "call", web: "call" }}
            size={18}
            tintColor={m3Colors.onPrimary}
          />
          <Text style={[styles.commButtonText, { color: m3Colors.onPrimary }]} numberOfLines={1}>
            {t('customer.call')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.commButton, styles.whatsAppCommButton]}
          activeOpacity={0.8}
          onPress={() => openWhatsAppChat(phone, name, { language, t })}
        >
          <SymbolView
            name={{ ios: "message.fill", android: "chat", web: "chat" }}
            size={18}
            tintColor="#FFFFFF"
          />
          <Text style={[styles.commButtonText, { color: "#FFFFFF" }]} numberOfLines={1}>
            {t('customer.whatsapp')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Row 2: Log Delivery & Send Bill */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.commButton,
            {
              backgroundColor: m3Colors.surfaceContainerHigh,
              borderColor: m3Colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          activeOpacity={0.8}
          onPress={() => {
            if (customerId) {
              router.push({
                pathname: "/(tabs)",
                params: { customerId: String(customerId) },
              } as any);
            } else {
              router.push("/(tabs)" as any);
            }
          }}
        >
          <SymbolView
            name={{ ios: "plus.circle.fill", android: "add_circle", web: "add_circle" }}
            size={18}
            tintColor={m3Colors.primary}
          />
          <Text
            style={[styles.commButtonText, { color: m3Colors.onSurface }]}
            numberOfLines={1}
          >
            {t('customer.logDelivery')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.commButton,
            {
              backgroundColor: m3Colors.tertiaryContainer,
              borderColor: m3Colors.tertiaryContainer,
              borderWidth: 1,
            },
          ]}
          activeOpacity={0.8}
          onPress={() =>
            sendWhatsAppBill(phone, name, bottleBalance, outstandingBalance, {
              language,
              t,
            })
          }
        >
          <SymbolView
            name={{ ios: "doc.text.fill", android: "receipt_long", web: "receipt_long" }}
            size={18}
            tintColor={m3Colors.onTertiaryContainer}
          />
          <Text
            style={[styles.commButtonText, { color: m3Colors.onTertiaryContainer }]}
            numberOfLines={1}
          >
            {t('customer.sendBill')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quickActionsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  commButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    borderRadius: 10,
    gap: 8,
    paddingHorizontal: 8,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  commButtonText: {
    fontWeight: "700",
    fontSize: 13,
  },
  whatsAppCommButton: {
    backgroundColor: "#25D366",
  },
});

export default QuickActions;
