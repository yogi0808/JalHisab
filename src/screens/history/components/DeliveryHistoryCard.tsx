import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { DeliveryWithCustomer } from '@/db/schema';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';

export interface DeliveryHistoryCardProps {
  item: DeliveryWithCustomer;
}

const isToday = (dateStr: string) => {
  const d = new Date(dateStr);
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export function DeliveryHistoryCard({ item }: DeliveryHistoryCardProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  const isCorrection = item.delivered_jars < 0 || item.returned_jars < 0;
  const isCollectedOnly =
    !isCorrection &&
    item.delivered_jars === 0 &&
    item.returned_jars > 0 &&
    item.amount === 0 &&
    item.payment_received === 0;

  const hasGiven = item.delivered_jars !== 0;
  const hasCollected = item.returned_jars !== 0;
  const displayAmount = item.amount > 0 ? item.amount : item.payment_received;
  const isPartialPayment =
    item.amount > item.payment_received && item.payment_received > 0;

  const locale =
    language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';

  const formatTimestamp = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const formatDateHeader = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isToday(dateStr)) return t('common.today');
      return d.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return dateStr;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    if (method === 'cash') return t('delivery.cash');
    if (method === 'online') return t('delivery.online');
    if (method === 'credit') return t('delivery.credit');
    return method;
  };

  const isCredit = item.payment_method === 'credit';
  const isOnline = item.payment_method === 'online';

  const badgeBgColor = isCredit
    ? m3Colors.errorContainer
    : isOnline
      ? m3Colors.primaryContainer
      : m3Colors.tertiaryContainer;

  const badgeTextColor = isCredit
    ? m3Colors.onErrorContainer
    : isOnline
      ? m3Colors.onPrimaryContainer
      : m3Colors.onTertiaryContainer;

  const amountColor = isCredit ? m3Colors.error : m3Colors.onSurface;

  return (
    <TouchableOpacity
      activeOpacity={0.72}
      onPress={() => router.push(`/customer/${item.customer_id}` as any)}
      style={[
        styles.card,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: m3Colors.outlineVariant,
        },
      ]}
    >
      {/* Left: Customer Initials Avatar (Google Pay style) */}
      <View
        style={[
          styles.avatar,
          { backgroundColor: m3Colors.primaryContainer },
        ]}
      >
        <Text
          style={[styles.avatarText, { color: m3Colors.onPrimaryContainer }]}
        >
          {getInitials(item.customer_name)}
        </Text>
      </View>

      {/* Center: Customer Name, Date/Time, Jar Counts */}
      <View style={styles.centerContent}>
        <Text
          style={[styles.customerName, { color: m3Colors.onSurface }]}
          numberOfLines={1}
        >
          {item.customer_name}
        </Text>

        <Text
          style={[styles.timestamp, { color: m3Colors.onSurfaceVariant }]}
          numberOfLines={1}
        >
          {formatDateHeader(item.date)} • {formatTimestamp(item.date)}
        </Text>

        {(hasGiven || hasCollected) && (
          <View style={styles.jarsRow}>
            {hasGiven && (
              <View style={styles.jarTag}>
                <SymbolView
                  name={{
                    ios: 'drop.fill',
                    android: 'water_drop',
                    web: 'water_drop',
                  }}
                  size={12}
                  tintColor={m3Colors.primary}
                />
                <Text style={[styles.jarText, { color: m3Colors.primary }]}>
                  {item.delivered_jars} {t('delivery.fullJars')}
                </Text>
              </View>
            )}

            {hasCollected && (
              <View style={styles.jarTag}>
                <SymbolView
                  name={{
                    ios: 'arrow.down.circle.fill',
                    android: 'download',
                    web: 'download',
                  }}
                  size={12}
                  tintColor="#D97706"
                />
                <Text style={[styles.jarText, { color: '#D97706' }]}>
                  {item.returned_jars} {t('delivery.emptyJars')}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Right: Correction badge, or Amount & Payment Method Badge, plus Running Balance */}
      {(isCorrection || !isCollectedOnly || item.balance_after !== undefined) && (
        <View style={styles.rightContent}>
          {isCorrection ? (
            <View
              style={[
                styles.methodBadge,
                { backgroundColor: m3Colors.secondaryContainer },
              ]}
            >
              <Text
                style={[
                  styles.methodBadgeText,
                  { color: m3Colors.onSecondaryContainer },
                ]}
              >
                {t('history.correction')}
              </Text>
            </View>
          ) : !isCollectedOnly ? (
            <>
              <Text style={[styles.amountText, { color: amountColor }]}>
                ₹{displayAmount}
              </Text>

              {isPartialPayment && (
                <Text style={[styles.partialText, { color: m3Colors.tertiary }]}>
                  {t('history.paidLabel')}: ₹{item.payment_received}
                </Text>
              )}

              {item.payment_method ? (
                <View
                  style={[
                    styles.methodBadge,
                    { backgroundColor: badgeBgColor },
                  ]}
                >
                  <Text
                    style={[styles.methodBadgeText, { color: badgeTextColor }]}
                  >
                    {getPaymentMethodLabel(item.payment_method)}
                  </Text>
                </View>
              ) : null}
            </>
          ) : null}

          {item.balance_after !== undefined && (
            <Text
              style={[
                styles.balanceText,
                {
                  color:
                    item.balance_after > 0
                      ? m3Colors.error
                      : m3Colors.onSurfaceVariant,
                },
              ]}
            >
              {t('history.balanceLabel')}: ₹{item.balance_after}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  centerContent: {
    flex: 1,
    marginHorizontal: 12,
    minWidth: 0,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  jarsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 5,
  },
  jarTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  jarText: {
    fontSize: 12,
    fontWeight: '600',
  },
  rightContent: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  partialText: {
    fontSize: 11,
    fontWeight: '600',
  },
  methodBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  methodBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  balanceText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default DeliveryHistoryCard;
