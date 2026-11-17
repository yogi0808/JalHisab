import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Customer } from '@/db/schema';
import { makePhoneCall, openWhatsAppChat } from '@/utils/communication';
import { useM3Colors } from '@/theme';
import { useTranslation } from '@/i18n';

export interface CustomerListItemProps {
  customer: Customer;
  onPress?: (customer: Customer) => void;
}

export function CustomerListItem({ customer, onPress }: CustomerListItemProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();
  const isActive = customer.status === 'active';

  const handlePress = () => {
    if (onPress) {
      onPress(customer);
    } else {
      router.push(`/customer/${customer.id}` as any);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: m3Colors.outlineVariant,
          shadowColor: m3Colors.scrim,
        },
      ]}
      activeOpacity={0.7}
      onPress={handlePress}
    >
      {/* Card Header: Name and Status */}
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={[styles.customerName, { color: m3Colors.onSurface }]} numberOfLines={1}>
            {customer.name}
          </Text>
          {customer.phone ? (
            <Text
              style={[styles.customerPhone, { color: m3Colors.onSurfaceVariant }]}
              numberOfLines={1}
            >
              {customer.phone}
            </Text>
          ) : null}
        </View>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isActive
                ? m3Colors.tertiaryContainer
                : m3Colors.surfaceContainer,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: isActive
                  ? m3Colors.onTertiaryContainer
                  : m3Colors.onSurfaceVariant,
              },
            ]}
          >
            {isActive ? t('common.active').toUpperCase() : t('common.inactive').toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Short Address */}
      {customer.address ? (
        <View style={styles.addressRow}>
          <SymbolView
            name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
            size={14}
            tintColor={m3Colors.onSurfaceVariant}
          />
          <Text
            style={[styles.addressText, { color: m3Colors.onSurfaceVariant }]}
            numberOfLines={1}
          >
            {customer.address}
          </Text>
        </View>
      ) : null}

      {/* Pricing & Balance Metrics */}
      <View style={[styles.metricsRow, { borderTopColor: m3Colors.outlineVariant }]}>
        {/* Jar Refill Price */}
        <View
          style={[
            styles.metricPill,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <Text style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}>
            {t('delivery.refill')}
          </Text>
          <Text style={[styles.metricValue, { color: m3Colors.onSurface }]}>₹{customer.jar_price}</Text>
        </View>

        {/* Jar 2 / Deposit Price */}
        {customer.jar_price_2 > 0 ? (
          <View
            style={[
              styles.metricPill,
              {
                backgroundColor: m3Colors.surfaceContainerLow,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}>
              {t('delivery.deposit')}
            </Text>
            <Text style={[styles.metricValue, { color: m3Colors.onSurface }]}>₹{customer.jar_price_2}</Text>
          </View>
        ) : null}

        {/* Bottles Held */}
        <View
          style={[
            styles.metricPill,
            customer.bottle_balance > 0
              ? {
                  backgroundColor: m3Colors.primaryContainer,
                  borderColor: m3Colors.primaryContainer,
                }
              : {
                  backgroundColor: m3Colors.surfaceContainerLow,
                  borderColor: m3Colors.outlineVariant,
                },
          ]}
        >
          <Text
            style={[
              styles.metricLabel,
              {
                color:
                  customer.bottle_balance > 0
                    ? m3Colors.onPrimaryContainer
                    : m3Colors.onSurfaceVariant,
              },
            ]}
          >
            {language === 'hi' ? 'जार' : language === 'gu' ? 'જાર' : 'Jars'}
          </Text>
          <Text
            style={[
              styles.metricValue,
              {
                color:
                  customer.bottle_balance > 0
                    ? m3Colors.onPrimaryContainer
                    : m3Colors.onSurface,
              },
            ]}
          >
            {customer.bottle_balance}
          </Text>
        </View>

        {/* Due Balance if > 0 */}
        {customer.outstanding_balance > 0 ? (
          <View
            style={[
              styles.metricPill,
              {
                backgroundColor: m3Colors.errorContainer,
                borderColor: m3Colors.errorContainer,
              },
            ]}
          >
            <Text style={[styles.metricLabel, { color: m3Colors.onErrorContainer }]}>
              {language === 'hi' ? 'बकाया' : language === 'gu' ? 'બાકી' : 'Due'}
            </Text>
            <Text style={[styles.metricValue, { color: m3Colors.onErrorContainer }]}>
              ₹{customer.outstanding_balance}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Action Buttons: Call & WhatsApp */}
      <View style={styles.actionTray}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
          activeOpacity={0.8}
          onPress={(e) => {
            e.stopPropagation();
            makePhoneCall(customer.phone, { language, t });
          }}
        >
          <SymbolView
            name={{ ios: 'phone.fill', android: 'call', web: 'call' }}
            size={15}
            tintColor={m3Colors.primary}
          />
          <Text style={[styles.actionButtonText, { color: m3Colors.primary }]}>
            {t('customer.call')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
          activeOpacity={0.8}
          onPress={(e) => {
            e.stopPropagation();
            openWhatsAppChat(customer.phone, customer.name, { language, t });
          }}
        >
          <SymbolView
            name={{ ios: 'message.fill', android: 'chat', web: 'chat' }}
            size={15}
            tintColor={m3Colors.tertiary}
          />
          <Text style={[styles.actionButtonText, { color: m3Colors.tertiary }]}>
            {t('customer.whatsapp')}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  customerName: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  customerPhone: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  addressText: {
    fontSize: 13,
    fontWeight: '400',
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    marginBottom: 12,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionTray: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default CustomerListItem;
