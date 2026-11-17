import { Switch } from "@/components/ui";
import { Customer } from "@/db/schema";
import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { QuickActions } from "./QuickActions";

export interface CustomerProfileCardProps {
  customer: Customer;
  onStatusChange: (status: "active" | "inactive") => void;
}

export function CustomerProfileCard({
  customer,
  onStatusChange,
}: CustomerProfileCardProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();
  const isActive = customer.status === "active";

  return (
    <View
      style={[
        styles.profileCard,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: m3Colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.profileHeader}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={[styles.customerName, { color: m3Colors.onSurface }]}>
            {customer.name}
          </Text>
          {customer.phone ? (
            <Text
              style={[
                styles.customerPhone,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {customer.phone}
            </Text>
          ) : null}
        </View>
        <View
          style={[
            styles.statusBadge,
            isActive
              ? { backgroundColor: m3Colors.tertiaryContainer }
              : { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              isActive
                ? { color: m3Colors.onTertiaryContainer }
                : { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {isActive ? t('common.active').toUpperCase() : t('common.inactive').toUpperCase()}
          </Text>
        </View>
      </View>

      {customer.address ? (
        <View style={styles.addressRow}>
          <SymbolView
            name={{
              ios: "mappin.and.ellipse",
              android: "location_on",
              web: "location_on",
            }}
            size={16}
            tintColor={m3Colors.onSurfaceVariant}
          />
          <Text
            style={[styles.addressText, { color: m3Colors.onSurfaceVariant }]}
          >
            {customer.address}
          </Text>
        </View>
      ) : null}

      {/* Native M3 Switch for Active / Inactive Status */}
      <View
        style={[
          styles.statusSwitchRow,
          {
            backgroundColor: m3Colors.surfaceContainerLow,
            borderColor: m3Colors.outlineVariant,
          },
        ]}
      >
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text
            style={[styles.statusSwitchTitle, { color: m3Colors.onSurface }]}
          >
            {isActive ? `${t('common.status')}: ${t('common.active')}` : `${t('common.status')}: ${t('common.inactive')}`}
          </Text>
          <Text
            style={[
              styles.statusSwitchSub,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {language === 'hi'
              ? (isActive ? 'नियमित डिलीवरी चालू है' : 'डिलीवरी रोक दी गई है')
              : language === 'gu'
              ? (isActive ? 'નિયમિત ડિલિવરી ચાલુ છે' : 'ડિલિવરી સ્થગિત છે')
              : (isActive ? 'Receiving scheduled deliveries' : 'Deliveries paused')}
          </Text>
        </View>
        <Switch
          value={isActive}
          onValueChange={(val) =>
            onStatusChange(val ? "active" : "inactive")
          }
        />
      </View>

      {/* Large Call & WhatsApp Buttons */}
      <QuickActions
        phone={customer.phone}
        name={customer.name}
        bottleBalance={customer.bottle_balance}
        outstandingBalance={customer.outstanding_balance}
        customerId={customer.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  customerName: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  customerPhone: {
    fontSize: 14,
    marginTop: 2,
    fontWeight: "500",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  addressText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  statusSwitchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 14,
  },
  statusSwitchTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  statusSwitchSub: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default CustomerProfileCard;
