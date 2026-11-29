import React, { useState, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Card, LoadingIndicator } from '@/components/ui';
import DateRangePickerSheet, {
  formatLocalDateISO,
  parseLocalDateISO,
} from '@/components/DateRangePickerSheet';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import { getAnalyticsData, AnalyticsData } from '@/services/analytics';
import { RevenueChartCard } from './components/RevenueChartCard';
import { JarsChartCard } from './components/JarsChartCard';
import { PaymentBreakdownCard } from './components/PaymentBreakdownCard';
import { TopCustomersCard } from './components/TopCustomersCard';

type AnalyticsFilter = 'all' | 'today' | 'week' | 'month' | 'custom';

export function AnalyticsScreen() {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  const locale =
    language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';

  const [filter, setFilter] = useState<AnalyticsFilter>('month');
  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const dateFilterParams = useMemo(() => {
    const now = new Date();
    const todayISO = formatLocalDateISO(now);

    if (filter === 'today') {
      return { isToday: true };
    }
    if (filter === 'week') {
      const day = now.getDay();
      const diffToMonday = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diffToMonday);
      return {
        startDate: formatLocalDateISO(monday),
        endDate: todayISO,
      };
    }
    if (filter === 'month') {
      const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return {
        startDate: formatLocalDateISO(firstOfMonth),
        endDate: todayISO,
      };
    }
    if (filter === 'custom' && customStartDate) {
      return {
        startDate: customStartDate,
        endDate: customEndDate ?? customStartDate,
      };
    }
    return {};
  }, [filter, customStartDate, customEndDate]);

  const loadAnalytics = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const result = await getAnalyticsData(dateFilterParams);
        setData(result);
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dateFilterParams]
  );

  useFocusEffect(
    useCallback(() => {
      loadAnalytics(false);
    }, [loadAnalytics])
  );

  const customChipLabel = useMemo(() => {
    if (filter === 'custom' && customStartDate) {
      const start = parseLocalDateISO(customStartDate);
      const startStr = start.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
      if (!customEndDate || customEndDate === customStartDate) {
        return startStr;
      }
      const end = parseLocalDateISO(customEndDate);
      const endStr = end.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
      return `${startStr} – ${endStr}`;
    }
    return t('history.filterCustom');
  }, [filter, customStartDate, customEndDate, locale, t]);

  const handleSelectFilter = (next: AnalyticsFilter) => {
    if (next === 'custom') {
      setPickerVisible(true);
      return;
    }
    setFilter(next);
  };

  const handleApplyCustomRange = (startDate: string, endDate: string) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
    setFilter('custom');
    setPickerVisible(false);
  };

  const filterChips: { key: AnalyticsFilter; label: string }[] = [
    { key: 'all', label: t('history.filterAll') },
    { key: 'today', label: t('history.filterToday') },
    { key: 'week', label: t('history.filterWeek') },
    { key: 'month', label: t('history.filterMonth') },
    { key: 'custom', label: customChipLabel },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: m3Colors.surface }]}
      edges={['top']}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: m3Colors.outlineVariant },
        ]}
      >
        <Text style={[styles.headerTitle, { color: m3Colors.onSurface }]}>
          {t('analytics.title')}
        </Text>
        <Text
          style={[
            styles.headerSubtitle,
            { color: m3Colors.onSurfaceVariant },
          ]}
        >
          {t('analytics.subtitle')}
        </Text>

        {/* Filter Pills (wrapped in dedicated View for reliable label rendering) */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
          >
            {filterChips.map((chip) => {
              const isActive = filter === chip.key;
              return (
                <TouchableOpacity
                  key={chip.key}
                  activeOpacity={0.75}
                  onPress={() => handleSelectFilter(chip.key)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isActive
                        ? m3Colors.primary
                        : m3Colors.surfaceContainer,
                      borderColor: isActive
                        ? m3Colors.primary
                        : m3Colors.outlineVariant,
                    },
                  ]}
                >
                  {chip.key === 'custom' && (
                    <SymbolView
                      name={{
                        ios: 'calendar',
                        android: 'calendar_today',
                        web: 'calendar_today',
                      }}
                      size={14}
                      tintColor={
                        isActive ? m3Colors.onPrimary : m3Colors.onSurfaceVariant
                      }
                    />
                  )}
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: isActive
                          ? m3Colors.onPrimary
                          : m3Colors.onSurfaceVariant,
                      },
                    ]}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {loading && !data ? (
        <View style={styles.centerContainer}>
          <LoadingIndicator />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadAnalytics(true)}
              tintColor={m3Colors.primary}
            />
          }
        >
          {data && (
            <>
              {/* 1. Sales & Revenue Section */}
              <Text
                style={[styles.sectionTitle, { color: m3Colors.onSurface }]}
              >
                {t('analytics.salesAndRevenue')}
              </Text>
              <View style={styles.kpiGrid}>
                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.totalBilled')}
                  </Text>
                  <Text style={[styles.kpiValue, { color: m3Colors.primary }]}>
                    ₹{Math.round(data.sales.totalBilled)}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {data.sales.deliveryCount} {t('analytics.deliveriesCount')}
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.totalCollected')}
                  </Text>
                  <Text
                    style={[styles.kpiValue, { color: m3Colors.tertiary }]}
                  >
                    ₹{Math.round(data.sales.totalCollected)}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.collectionRate')}: {data.sales.collectionRate}%
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.totalDue')}
                  </Text>
                  <Text style={[styles.kpiValue, { color: m3Colors.error }]}>
                    ₹{Math.round(data.sales.totalDue)}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.avgOrderValue')}: ₹
                    {Math.round(data.sales.averageOrderValue)}
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.collectionRate')}
                  </Text>
                  <Text
                    style={[styles.kpiValue, { color: m3Colors.onSurface }]}
                  >
                    {data.sales.collectionRate}%
                  </Text>
                  <View
                    style={[
                      styles.rateTrack,
                      { backgroundColor: m3Colors.surfaceContainerHigh },
                    ]}
                  >
                    <View
                      style={[
                        styles.rateFill,
                        {
                          width: `${Math.min(100, data.sales.collectionRate)}%`,
                          backgroundColor: m3Colors.tertiary,
                        },
                      ]}
                    />
                  </View>
                </Card>
              </View>

              {/* 2. Revenue & Collection Chart */}
              <RevenueChartCard
                data={data.timeSeries}
                granularity={data.timeSeriesGranularity}
                locale={locale}
              />

              {/* 3. Jars & Stock Section */}
              <Text
                style={[styles.sectionTitle, { color: m3Colors.onSurface }]}
              >
                {t('analytics.jarsAndStock')}
              </Text>
              <View style={styles.kpiGrid}>
                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.totalDelivered')}
                  </Text>
                  <Text style={[styles.kpiValue, { color: m3Colors.primary }]}>
                    {data.jarsAndStock.totalDelivered}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.totalReturned')}:{' '}
                    {data.jarsAndStock.totalReturned}
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.netJarChange')}
                  </Text>
                  <Text
                    style={[
                      styles.kpiValue,
                      {
                        color:
                          data.jarsAndStock.netJarChange >= 0
                            ? m3Colors.primary
                            : '#D97706',
                      },
                    ]}
                  >
                    {data.jarsAndStock.netJarChange}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.todayOpeningStock')}:{' '}
                    {data.jarsAndStock.todayOpeningStock !== null
                      ? data.jarsAndStock.todayOpeningStock
                      : t('analytics.notSet')}
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.jarsWithCustomers')}
                  </Text>
                  <Text
                    style={[styles.kpiValue, { color: m3Colors.onSurface }]}
                  >
                    {data.jarsAndStock.totalJarsHeldByCustomers}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.avgOpeningStock')}:{' '}
                    {data.jarsAndStock.periodAvgOpeningStock}
                  </Text>
                </Card>

                <Card style={styles.kpiCard}>
                  <Text
                    style={[
                      styles.kpiLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('analytics.depositsHeld')}
                  </Text>
                  <Text
                    style={[styles.kpiValue, { color: m3Colors.onSurface }]}
                  >
                    ₹{Math.round(data.jarsAndStock.totalDepositsHeld)}
                  </Text>
                  <Text
                    style={[
                      styles.kpiSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.activeCustomers')}:{' '}
                    {data.jarsAndStock.activeCustomers} •{' '}
                    {t('analytics.inactiveCustomers')}:{' '}
                    {data.jarsAndStock.inactiveCustomers}
                  </Text>
                </Card>
              </View>

              {/* 4. Delivered vs Returned Jars Chart */}
              <JarsChartCard
                data={data.timeSeries}
                granularity={data.timeSeriesGranularity}
                locale={locale}
              />

              {/* 5. Payment Method Breakdown */}
              <PaymentBreakdownCard items={data.paymentBreakdown} />

              {/* 6. Top Customers */}
              <TopCustomersCard
                byRevenue={data.topCustomersByRevenue}
                byJars={data.topCustomersByJars}
                byDue={data.topCustomersByDue}
              />

              {/* Empty state hint if no deliveries in period */}
              {data.sales.deliveryCount === 0 && (
                <Card style={styles.emptyCard}>
                  <Text
                    style={[styles.emptyTitle, { color: m3Colors.onSurface }]}
                  >
                    {t('analytics.noDataTitle')}
                  </Text>
                  <Text
                    style={[
                      styles.emptyDesc,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('analytics.noDataDesc')}
                  </Text>
                </Card>
              )}
            </>
          )}
        </ScrollView>
      )}

      <DateRangePickerSheet
        visible={pickerVisible}
        initialStartDate={customStartDate}
        initialEndDate={customEndDate}
        onDismiss={() => setPickerVisible(false)}
        onApply={handleApplyCustomRange}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  filterContainer: {
    marginTop: 12,
  },
  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 4,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: 14,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 4,
  },
  kpiSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  rateTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 4,
  },
  rateFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: 'center',
  },
});

export default AnalyticsScreen;
