import { LoadingIndicator } from "@/components/ui";
import { DeliveryWithCustomer } from "@/db/schema";
import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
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
  const { t, language } = useTranslation();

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
          {t('history.title')}
        </Text>
        <Text
          style={[styles.ledgerCount, { color: m3Colors.onSurfaceVariant }]}
        >
          {language === 'hi'
            ? totalRecords > 0
              ? `${totalRecords} में से ${deliveries.length} रिकॉर्ड`
              : `${deliveries.length} रिकॉर्ड`
            : language === 'gu'
            ? totalRecords > 0
              ? `${totalRecords} માંથી ${deliveries.length} રેકોર્ડ`
              : `${deliveries.length} રેકોર્ડ`
            : totalRecords > 0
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
            {t('customer.noDeliveriesYet')}
          </Text>
        </View>
      ) : (
        <>
          {deliveries.map((deliv) => {
            const methodLabel =
              deliv.payment_method === 'cash'
                ? t('delivery.cash')
                : deliv.payment_method === 'online'
                ? t('delivery.online')
                : deliv.payment_method === 'credit'
                ? t('delivery.credit')
                : deliv.payment_method;

            return (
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
                    {new Date(deliv.date).toLocaleDateString(
                      language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : undefined,
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
                  </Text>
                  <View style={styles.ledgerCanStats}>
                    <Text
                      style={[
                        styles.ledgerDelivered,
                        { color: m3Colors.tertiary },
                      ]}
                    >
                      {language === 'hi'
                        ? `+${deliv.delivered_jars} भरा`
                        : language === 'gu'
                        ? `+${deliv.delivered_jars} ભરેલ`
                        : `+${deliv.delivered_jars} Full`}
                    </Text>
                    <Text
                      style={[
                        styles.ledgerReturned,
                        { color: m3Colors.onSurfaceVariant },
                      ]}
                    >
                      {language === 'hi'
                        ? `-${deliv.returned_jars} खाली`
                        : language === 'gu'
                        ? `-${deliv.returned_jars} ખાલી`
                        : `-${deliv.returned_jars} Empty`}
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
                    {language === 'hi'
                      ? `भुगतान: ₹${deliv.payment_received} (${methodLabel})`
                      : language === 'gu'
                      ? `ચૂકવેલ: ₹${deliv.payment_received} (${methodLabel})`
                      : `Paid: ₹${deliv.payment_received} (${methodLabel})`}
                  </Text>
                </View>
              </View>
            );
          })}

          {loadingMore && (
            <View style={styles.ledgerLoaderRow}>
              <LoadingIndicator size={20} color={m3Colors.primary} />
              <Text
                style={[
                  styles.ledgerLoaderText,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('common.loading')}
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
                {language === 'hi'
                  ? `और रिकॉर्ड देखें (${deliveries.length}/${totalRecords})`
                  : language === 'gu'
                  ? `વધુ રેકોર્ડ જુઓ (${deliveries.length}/${totalRecords})`
                  : `Load More History (${deliveries.length}/${totalRecords})`}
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
                {language === 'hi'
                  ? `सभी ${totalRecords} रिकॉर्ड लोड हो गए`
                  : language === 'gu'
                  ? `બધા ${totalRecords} રેકોર્ડ લોડ થઈ ગયા`
                  : `All ${totalRecords} records loaded`}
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
