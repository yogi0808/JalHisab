import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Card } from '@/components/ui';
import { useM3Colors } from '@/theme';
import { useTranslation } from '@/i18n';
import { TopCustomerItem } from '@/services/analytics';

type TopTab = 'revenue' | 'jars' | 'due';

interface TopCustomersCardProps {
  byRevenue: TopCustomerItem[];
  byJars: TopCustomerItem[];
  byDue: TopCustomerItem[];
}

export function TopCustomersCard({
  byRevenue,
  byJars,
  byDue,
}: TopCustomersCardProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TopTab>('revenue');

  const list =
    activeTab === 'revenue'
      ? byRevenue
      : activeTab === 'jars'
      ? byJars
      : byDue;

  const tabs: { key: TopTab; label: string }[] = [
    { key: 'revenue', label: t('analytics.byRevenue') },
    { key: 'jars', label: t('analytics.byJars') },
    { key: 'due', label: t('analytics.byDue') },
  ];

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: m3Colors.onSurface }]}>
        {t('analytics.topCustomers')}
      </Text>

      <View
        style={[
          styles.segmentContainer,
          { backgroundColor: m3Colors.surfaceContainerLow },
        ]}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.75}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.segmentButton,
                isActive && {
                  backgroundColor: m3Colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: isActive
                      ? m3Colors.onPrimary
                      : m3Colors.onSurfaceVariant,
                  },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {list.length === 0 ? (
        <Text
          style={[styles.emptyText, { color: m3Colors.onSurfaceVariant }]}
        >
          {t('common.noData')}
        </Text>
      ) : (
        <View style={styles.listContainer}>
          {list.map((customer, index) => {
            const primaryValue =
              activeTab === 'revenue'
                ? `₹${Math.round(customer.totalBilled)}`
                : activeTab === 'jars'
                ? `${customer.deliveredJars} ${t('analytics.jarsShort')}`
                : `₹${Math.round(customer.currentOutstanding)}`;

            const secondaryValue =
              activeTab === 'due'
                ? `${customer.currentBottleBalance} ${t('analytics.jarsShort')}`
                : `${customer.deliveredJars} ${t('analytics.jarsShort')} • ${t('analytics.dueShort')} ₹${Math.round(customer.currentOutstanding)}`;

            return (
              <TouchableOpacity
                key={customer.id}
                activeOpacity={0.7}
                onPress={() => router.push(`/customer/${customer.id}`)}
                style={[
                  styles.customerRow,
                  index < list.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: m3Colors.outlineVariant,
                  },
                ]}
              >
                <View style={styles.customerLeft}>
                  <View
                    style={[
                      styles.rankBadge,
                      {
                        backgroundColor:
                          index === 0
                            ? m3Colors.primaryContainer
                            : m3Colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rankText,
                        {
                          color:
                            index === 0
                              ? m3Colors.onPrimaryContainer
                              : m3Colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {index + 1}
                    </Text>
                  </View>
                  <View style={styles.customerInfo}>
                    <Text
                      style={[
                        styles.customerName,
                        { color: m3Colors.onSurface },
                      ]}
                      numberOfLines={1}
                    >
                      {customer.name}
                    </Text>
                    <Text
                      style={[
                        styles.customerSub,
                        { color: m3Colors.onSurfaceVariant },
                      ]}
                      numberOfLines={1}
                    >
                      {secondaryValue}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.primaryMetric,
                    {
                      color:
                        activeTab === 'due'
                          ? m3Colors.error
                          : m3Colors.primary,
                    },
                  ]}
                >
                  {primaryValue}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  segmentContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
  listContainer: {
    gap: 2,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  customerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 12,
    fontWeight: '800',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
  },
  customerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  primaryMetric: {
    fontSize: 15,
    fontWeight: '800',
  },
});

export default TopCustomersCard;
