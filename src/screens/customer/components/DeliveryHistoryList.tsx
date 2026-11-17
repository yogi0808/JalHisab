import { LoadingIndicator } from "@/components/ui";
import { DeliveryWithCustomer } from "@/db/schema";
import { useM3Colors } from "@/theme";
import { SymbolView } from "expo-symbols";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface DeliveryHistoryListProps {
  deliveries: DeliveryWithCustomer[];
  totalRecords: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  pageSize?: number;
}

export function DeliveryHistoryList({
  deliveries,
  totalRecords,
  hasMore,
  loadingMore,
  onLoadMore,
  pageSize = 20,
}: DeliveryHistoryListProps) {
  const m3Colors = useM3Colors();

  return (
    <View
      style={[
        styles.ledgerSection,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: m3Colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.ledgerSectionHeader}>
        <Text
          style={[styles.ledgerSectionTitle, { color: m3Colors.onSurface }]}
        >
          Delivery History
        </Text>
        <Text
          style={[styles.ledgerCount, { color: m3Colors.onSurfaceVariant }]}
        >
          {totalRecords > 0
            ? `${deliveries.length} of ${totalRecords} records`
            : `${deliveries.length} records`}
        </Text>
      </View>

      {deliveries.length === 0 ? (
        <View style={styles.emptyLedger}>
          <Text
            style={[
              styles.emptyLedgerText,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            No delivery transactions recorded for this customer yet.
          </Text>
        </View>
      ) : (
        <>
          {deliveries.map((deliv) => (
            <View
              key={deliv.id}
              style={[
                styles.ledgerItem,
                { borderBottomColor: m3Colors.outlineVariant },
              ]}
            >
              <View style={styles.ledgerItemLeft}>
                <Text
                  style={[styles.ledgerDate, { color: m3Colors.onSurface }]}
                >
                  {new Date(deliv.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
                <View style={styles.ledgerCanStats}>
                  <Text
                    style={[
                      styles.ledgerDelivered,
                      { color: m3Colors.tertiary },
                    ]}
                  >
                    +{deliv.delivered_jars} Full
                  </Text>
                  <Text
                    style={[
                      styles.ledgerReturned,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    -{deliv.returned_jars} Empty
                  </Text>
                </View>
              </View>

              <View style={styles.ledgerItemRight}>
                <Text
                  style={[
                    styles.ledgerAmount,
                    { color: m3Colors.onSurface },
                  ]}
                >
                  ₹{deliv.amount}
                </Text>
                <Text
                  style={[
                    styles.ledgerPaid,
                    { color: m3Colors.onSurfaceVariant },
                  ]}
                >
                  Paid: ₹{deliv.payment_received} ({deliv.payment_method})
                </Text>
              </View>
            </View>
          ))}

          {loadingMore && (
            <View style={styles.ledgerLoaderRow}>
              <LoadingIndicator size={20} color={m3Colors.primary} />
              <Text
                style={[
                  styles.ledgerLoaderText,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                Loading more records...
              </Text>
            </View>
          )}

          {hasMore && !loadingMore && (
            <TouchableOpacity
              style={[
                styles.loadMoreBtn,
                {
                  backgroundColor: m3Colors.surfaceContainerHigh,
                  borderColor: m3Colors.outlineVariant,
                },
              ]}
              onPress={onLoadMore}
              activeOpacity={0.7}
            >
              <SymbolView
                name={{
                  ios: "arrow.down",
                  android: "arrow_downward",
                  web: "arrow_downward",
                }}
                size={14}
                tintColor={m3Colors.primary}
              />
              <Text
                style={[
                  styles.loadMoreBtnText,
                  { color: m3Colors.primary },
                ]}
              >
                Load More History ({deliveries.length}/{totalRecords})
              </Text>
            </TouchableOpacity>
          )}

          {!hasMore && deliveries.length >= pageSize && (
            <View style={styles.allLoadedRow}>
              <Text
                style={[
                  styles.allLoadedText,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                All {totalRecords} records loaded
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ledgerSection: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  ledgerSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  ledgerSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  ledgerCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyLedger: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyLedgerText: {
    fontSize: 13,
    textAlign: "center",
  },
  ledgerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  ledgerItemLeft: {
    gap: 4,
  },
  ledgerDate: {
    fontSize: 13,
    fontWeight: "600",
  },
  ledgerCanStats: {
    flexDirection: "row",
    gap: 8,
  },
  ledgerDelivered: {
    fontSize: 12,
    fontWeight: "700",
  },
  ledgerReturned: {
    fontSize: 12,
    fontWeight: "600",
  },
  ledgerItemRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  ledgerAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
  ledgerPaid: {
    fontSize: 11,
  },
  ledgerLoaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  ledgerLoaderText: {
    fontSize: 13,
  },
  loadMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  loadMoreBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  allLoadedRow: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    marginTop: 4,
  },
  allLoadedText: {
    fontSize: 12,
  },
});

export default DeliveryHistoryList;
