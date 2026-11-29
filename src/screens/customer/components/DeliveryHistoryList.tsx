import { LoadingIndicator } from "@/components/ui";
import { DeliveryWithCustomer } from "@/db/schema";
import { useM3Colors } from "@/theme";
import { useTranslation } from "@/i18n";
import { SymbolView } from "expo-symbols";
import React from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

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
          <FlatList
            data={deliveries}
            keyExtractor={(deliv) => deliv.id.toString()}
            scrollEnabled={false}
            ItemSeparatorComponent={() => (
              <View
                style={[
                  styles.itemDivider,
                  { backgroundColor: m3Colors.outlineVariant },
                ]}
              />
            )}
            renderItem={({ item: deliv }) => {
              const isCorrection =
                deliv.delivered_jars < 0 || deliv.returned_jars < 0;
              const isCollectedOnly =
                deliv.delivered_jars === 0 &&
                deliv.returned_jars > 0 &&
                deliv.amount === 0 &&
                deliv.payment_received === 0;
              const hideAmountAndMethod = isCorrection || isCollectedOnly;

              const methodLabel =
                deliv.payment_method === 'cash'
                  ? t('delivery.cash')
                  : deliv.payment_method === 'online'
                  ? t('delivery.online')
                  : deliv.payment_method === 'credit'
                  ? t('delivery.credit')
                  : deliv.payment_method;

              const deliveredCountText =
                deliv.delivered_jars > 0
                  ? `+${deliv.delivered_jars}`
                  : `${deliv.delivered_jars}`;
              const returnedCountText =
                deliv.returned_jars > 0
                  ? `-${deliv.returned_jars}`
                  : `${deliv.returned_jars}`;

              return (
                <View style={styles.ledgerItem}>
                  <View style={styles.ledgerItemLeft}>
                    <View style={styles.ledgerDateRow}>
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
                      {isCorrection && (
                        <View
                          style={[
                            styles.correctionBadge,
                            { backgroundColor: m3Colors.secondaryContainer },
                          ]}
                        >
                          <Text
                            style={[
                              styles.correctionBadgeText,
                              { color: m3Colors.onSecondaryContainer },
                            ]}
                          >
                            {t('history.correction')}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.ledgerCanStats}>
                      <Text
                        style={[
                          styles.ledgerDelivered,
                          {
                            color:
                              deliv.delivered_jars < 0
                                ? m3Colors.error
                                : m3Colors.tertiary,
                          },
                        ]}
                      >
                        {language === 'hi'
                          ? `${deliveredCountText} भरा`
                          : language === 'gu'
                          ? `${deliveredCountText} ભરેલ`
                          : `${deliveredCountText} Full`}
                      </Text>
                      <Text
                        style={[
                          styles.ledgerReturned,
                          {
                            color:
                              deliv.returned_jars < 0
                                ? m3Colors.error
                                : m3Colors.onSurfaceVariant,
                          },
                        ]}
                      >
                        {language === 'hi'
                          ? `${returnedCountText} खाली`
                          : language === 'gu'
                          ? `${returnedCountText} ખાલી`
                          : `${returnedCountText} Empty`}
                      </Text>
                    </View>
                  </View>

                  {(!hideAmountAndMethod || deliv.balance_after !== undefined) && (
                    <View style={styles.ledgerItemRight}>
                      {!hideAmountAndMethod && (
                        <>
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
                            {methodLabel}
                          </Text>
                        </>
                      )}
                      {deliv.balance_after !== undefined && (
                        <Text
                          style={[
                            styles.ledgerBalanceAfter,
                            {
                              color:
                                deliv.balance_after > 0
                                  ? m3Colors.error
                                  : m3Colors.onSurfaceVariant,
                            },
                          ]}
                        >
                          {`${t('history.balanceLabel')}: ₹${deliv.balance_after}`}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              );
            }}
          />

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
  },
  itemDivider: {
    height: 1,
  },
  ledgerItemLeft: {
    gap: 4,
  },
  ledgerDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  correctionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  correctionBadgeText: {
    fontSize: 10,
    fontWeight: "700",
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
  ledgerBalanceAfter: {
    fontSize: 11,
    fontWeight: "600",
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
