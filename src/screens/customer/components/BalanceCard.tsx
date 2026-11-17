import { Customer } from "@/db/schema";
import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export interface BalanceCardProps {
  customer: Customer;
}

export function BalanceCard({ customer }: BalanceCardProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  return (
    <View style={styles.container}>
      {/* 2x2 Key Metrics Card Grid */}
      <View style={styles.metricsGrid}>
        {/* Jar Refill Rate */}
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <Text
              style={[
                styles.metricCardLabel,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {t('delivery.refill')}
            </Text>
            <View
              style={[
                styles.metricIconPill,
                { backgroundColor: m3Colors.surfaceContainerHigh },
              ]}
            >
              <Text style={[styles.metricRupee, { color: m3Colors.primary }]}>
                ₹
              </Text>
            </View>
          </View>
          <Text style={[styles.metricCardValue, { color: m3Colors.onSurface }]}>
            ₹{customer.jar_price}
          </Text>
          <Text
            style={[
              styles.metricCardCaption,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {language === 'hi' ? 'प्रति 20L रिफिल' : language === 'gu' ? 'પ્રતિ 20L રીફિલ' : 'per 20L refill'}
          </Text>
        </View>

        {/* Jar 2 / Deposit Price */}
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <Text
              style={[
                styles.metricCardLabel,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {t('delivery.deposit')}
            </Text>
            <View
              style={[
                styles.metricIconPill,
                { backgroundColor: m3Colors.surfaceContainerHigh },
              ]}
            >
              <Text style={[styles.metricRupee, { color: m3Colors.primary }]}>
                ₹
              </Text>
            </View>
          </View>
          <Text style={[styles.metricCardValue, { color: m3Colors.onSurface }]}>
            ₹{customer.jar_price_2}
          </Text>
          <Text
            style={[
              styles.metricCardCaption,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {language === 'hi' ? 'कंटेनर दर' : language === 'gu' ? 'કન્ટેનર દર' : 'container rate'}
          </Text>
        </View>

        {/* Current Bottles Balance */}
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor:
                customer.bottle_balance > 0
                  ? m3Colors.surfaceContainerLow
                  : m3Colors.surfaceContainerLowest,
              borderColor:
                customer.bottle_balance > 0
                  ? m3Colors.primary
                  : m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <Text
              style={[
                styles.metricCardLabel,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {t('customer.bottleBalance')}
            </Text>
            <SymbolView
              name={{
                ios: "cylinder.split.1x2",
                android: "water_bottle",
                web: "water_bottle",
              }}
              size={16}
              tintColor={m3Colors.primary}
            />
          </View>
          <Text style={[styles.metricCardValue, { color: m3Colors.primary }]}>
            {customer.bottle_balance}
          </Text>
          <Text
            style={[
              styles.metricCardCaption,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {language === 'hi' ? 'ग्राहक के पास जार' : language === 'gu' ? 'ગ્રાહક પાસે જાર' : 'canisters with customer'}
          </Text>
        </View>

        {/* Outstanding Balance */}
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor:
                customer.outstanding_balance > 0
                  ? m3Colors.errorContainer
                  : m3Colors.surfaceContainerLowest,
              borderColor:
                customer.outstanding_balance > 0
                  ? m3Colors.error
                  : m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <Text
              style={[
                styles.metricCardLabel,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {t('customer.outstandingDue')}
            </Text>
            <Text
              style={[
                styles.metricRupee,
                {
                  color:
                    customer.outstanding_balance > 0
                      ? m3Colors.error
                      : m3Colors.primary,
                },
              ]}
            >
              ₹
            </Text>
          </View>
          <Text
            style={[
              styles.metricCardValue,
              {
                color:
                  customer.outstanding_balance > 0
                    ? m3Colors.onErrorContainer
                    : m3Colors.onSurface,
              },
            ]}
          >
            ₹{customer.outstanding_balance}
          </Text>
          <Text
            style={[
              styles.metricCardCaption,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {customer.outstanding_balance > 0
              ? (language === 'hi' ? 'भुगतान बाकी' : language === 'gu' ? 'ચુકવણી બાકી' : 'payment pending')
              : (language === 'hi' ? 'सब चुकता' : language === 'gu' ? 'બધું ચૂકતે' : 'all settled')}
          </Text>
        </View>
      </View>

      {/* Security Deposit Held */}
      <View
        style={[
          styles.depositInfoCard,
          {
            backgroundColor: m3Colors.surfaceContainerLowest,
            borderColor: m3Colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.depositRow}>
          <View>
            <Text style={[styles.depositTitle, { color: m3Colors.onSurface }]}>
              {t('customer.depositAmount')}
            </Text>
            <Text
              style={[
                styles.depositSubtitle,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {language === 'hi'
                ? 'वापसी योग्य सुरक्षा जमा राशि'
                : language === 'gu'
                ? 'પરત મળવાપાત્ર ડિપોઝિટ'
                : 'Refundable container deposit held'}
            </Text>
          </View>
          <Text style={[styles.depositValue, { color: m3Colors.primary }]}>
            ₹{customer.deposit_amount}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: "45%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  metricCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  metricCardLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  metricIconPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  metricRupee: {
    fontSize: 13,
    fontWeight: "700",
  },
  metricCardValue: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  metricCardCaption: {
    fontSize: 11,
    marginTop: 2,
  },
  depositInfoCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  depositRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  depositTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  depositSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  depositValue: {
    fontSize: 18,
    fontWeight: "800",
  },
});

export default BalanceCard;
