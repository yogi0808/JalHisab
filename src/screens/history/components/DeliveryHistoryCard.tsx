import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { DeliveryWithCustomer } from '@/db/schema';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';

export interface DeliveryHistoryCardProps {
  item: DeliveryWithCustomer;
  onDelete: (item: DeliveryWithCustomer) => void;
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

export function DeliveryHistoryCard({ item, onDelete }: DeliveryHistoryCardProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();
  const hasGiven = item.delivered_jars > 0;
  const hasCollected = item.returned_jars > 0;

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
        month: 'short',
        day: 'numeric',
        year: 'numeric',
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

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: m3Colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <TouchableOpacity
          style={styles.customerLink}
          activeOpacity={0.7}
          onPress={() => router.push(`/customer/${item.customer_id}` as any)}
        >
          <Text
            style={[styles.customerName, { color: m3Colors.onSurface }]}
            numberOfLines={1}
          >
            {item.customer_name}
          </Text>
          <Text
            style={[styles.timestamp, { color: m3Colors.onSurfaceVariant }]}
          >
            {formatDateHeader(item.date)} • {formatTimestamp(item.date)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          hitSlop={8}
          onPress={() => onDelete(item)}
        >
          <SymbolView
            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
            size={15}
            tintColor={m3Colors.onSurfaceVariant}
          />
        </TouchableOpacity>
      </View>

      {/* Jar and Payment Pills */}
      <View style={styles.pillsRow}>
        {hasGiven && (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: m3Colors.surfaceContainerLow,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <SymbolView
              name={{
                ios: 'drop.fill',
                android: 'water_drop',
                web: 'water_drop',
              }}
              size={13}
              tintColor={m3Colors.primary}
            />
            <Text style={[styles.pillGivenText, { color: m3Colors.primary }]}>
              +{item.delivered_jars} {t('delivery.fullJars')}
            </Text>
          </View>
        )}

        {hasCollected && (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: m3Colors.surfaceContainerLow,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <SymbolView
              name={{
                ios: 'arrow.down.circle.fill',
                android: 'download',
                web: 'download',
              }}
              size={13}
              tintColor="#D97706"
            />
            <Text style={styles.pillCollectedText}>
              -{item.returned_jars} {t('delivery.emptyJars')}
            </Text>
          </View>
        )}

        {item.amount > 0 && (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: m3Colors.surfaceContainer,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text
              style={[styles.pillAmountText, { color: m3Colors.onSurface }]}
            >
              ₹{item.amount}
            </Text>
          </View>
        )}

        {item.payment_received > 0 && (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: m3Colors.surfaceContainerLow,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text style={[styles.pillPaidText, { color: m3Colors.tertiary }]}>
              {t('home.payment')}: ₹{item.payment_received}
            </Text>
          </View>
        )}

        {item.payment_method ? (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: m3Colors.surfaceContainerLow,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text
              style={[
                styles.pillMethodText,
                {
                  color:
                    item.payment_method === 'credit'
                      ? m3Colors.error
                      : m3Colors.onSurfaceVariant,
                },
              ]}
            >
              {getPaymentMethodLabel(item.payment_method)}
            </Text>
          </View>
        ) : null}
      </View>

      {item.notes ? (
        <Text
          style={[styles.notesText, { color: m3Colors.onSurfaceVariant }]}
          numberOfLines={1}
        >
          {item.notes}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  customerLink: {
    flex: 1,
    marginRight: 8,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  pillGivenText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pillCollectedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
  pillAmountText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillPaidText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pillMethodText: {
    fontSize: 11,
    fontWeight: '600',
  },
  notesText: {
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 6,
  },
});

export default DeliveryHistoryCard;
