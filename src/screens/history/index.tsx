import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { getDeliveries, getDeliveryCount, getCustomers } from '@/services';
import { Customer, DeliveryWithCustomer } from '@/db/schema';
import { LoadingIndicator } from '@/components/ui';
import DateRangePickerSheet, {
  formatLocalDateISO,
  parseLocalDateISO,
} from '@/components/DateRangePickerSheet';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import DeliveryHistoryCard from './components/DeliveryHistoryCard';
import MonthSectionHeader from './components/MonthSectionHeader';
import CustomerFilterSheet from './components/CustomerFilterSheet';

type HistoryFilter = 'all' | 'today' | 'week' | 'month' | 'custom';

type ListItem =
  | {
      type: 'header';
      id: string;
      monthLabel: string;
      deliveredJars: number;
      collectedAmount: number;
      dueAmount: number;
    }
  | {
      type: 'item';
      id: string;
      delivery: DeliveryWithCustomer;
    };

const PAGE_SIZE = 20;

export function HistoryScreen() {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  const locale =
    language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';

  const [deliveries, setDeliveries] = useState<DeliveryWithCustomer[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null
  );
  const [customerSheetVisible, setCustomerSheetVisible] = useState(false);

  const isFetchingMore = useRef(false);

  const filterParams = useMemo(() => {
    const now = new Date();
    const todayISO = formatLocalDateISO(now);
    const base: {
      customerId?: number;
      isToday?: boolean;
      startDate?: string;
      endDate?: string;
    } = {};

    if (selectedCustomerId !== null) {
      base.customerId = selectedCustomerId;
    }

    if (filter === 'today') {
      base.isToday = true;
    } else if (filter === 'week') {
      const day = now.getDay();
      const diffToMonday = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diffToMonday);
      base.startDate = formatLocalDateISO(monday);
      base.endDate = todayISO;
    } else if (filter === 'month') {
      const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      base.startDate = formatLocalDateISO(firstOfMonth);
      base.endDate = todayISO;
    } else if (filter === 'custom' && customStartDate) {
      base.startDate = customStartDate;
      base.endDate = customEndDate ?? customStartDate;
    }

    return base;
  }, [filter, customStartDate, customEndDate, selectedCustomerId]);

  const fetchCustomersList = useCallback(async () => {
    try {
      const list = await getCustomers();
      setCustomers(list);
    } catch (err) {
      console.error('Failed to load customers for filter:', err);
    }
  }, []);

  const fetchHistory = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [data, count] = await Promise.all([
          getDeliveries({
            ...filterParams,
            limit: PAGE_SIZE,
            offset: 0,
          }),
          getDeliveryCount(filterParams),
        ]);
        setDeliveries(data);
        setTotalCount(count);
        setHasMore(data.length < count);
      } catch (err) {
        console.error('Failed to fetch delivery history:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filterParams]
  );

  useEffect(() => {
    fetchCustomersList();
  }, [fetchCustomersList]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useFocusEffect(
    useCallback(() => {
      fetchCustomersList();
      fetchHistory();
    }, [fetchCustomersList, fetchHistory])
  );

  const onRefresh = useCallback(() => {
    fetchHistory(true);
  }, [fetchHistory]);

  const handleLoadMore = useCallback(async () => {
    if (
      isFetchingMore.current ||
      !hasMore ||
      loading ||
      refreshing ||
      loadingMore
    ) {
      return;
    }
    isFetchingMore.current = true;
    setLoadingMore(true);

    try {
      const nextBatch = await getDeliveries({
        ...filterParams,
        limit: PAGE_SIZE,
        offset: deliveries.length,
      });

      if (nextBatch.length > 0) {
        setDeliveries((prev) => {
          const combined = [...prev, ...nextBatch];
          setHasMore(combined.length < totalCount);
          return combined;
        });
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Failed to load more delivery history:', err);
    } finally {
      setLoadingMore(false);
      isFetchingMore.current = false;
    }
  }, [
    hasMore,
    loading,
    refreshing,
    loadingMore,
    filterParams,
    deliveries.length,
    totalCount,
  ]);

  const groupedListItems = useMemo<ListItem[]>(() => {
    if (deliveries.length === 0) return [];

    const monthGroups = new Map<
      string,
      {
        monthLabel: string;
        deliveredJars: number;
        collectedAmount: number;
        dueAmount: number;
        items: DeliveryWithCustomer[];
      }
    >();

    for (const delivery of deliveries) {
      const d = new Date(delivery.date);
      const isValidDate = !Number.isNaN(d.getTime());
      const monthKey = isValidDate
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : 'unknown';
      const monthLabel = isValidDate
        ? d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
        : delivery.date;

      let group = monthGroups.get(monthKey);
      if (!group) {
        group = {
          monthLabel,
          deliveredJars: 0,
          collectedAmount: 0,
          dueAmount: 0,
          items: [],
        };
        monthGroups.set(monthKey, group);
      }

      group.deliveredJars += delivery.delivered_jars;
      group.collectedAmount += delivery.payment_received;
      const due = Math.max(0, delivery.amount - delivery.payment_received);
      group.dueAmount += due;
      group.items.push(delivery);
    }

    const result: ListItem[] = [];
    for (const [monthKey, group] of monthGroups.entries()) {
      result.push({
        type: 'header',
        id: `header-${monthKey}`,
        monthLabel: group.monthLabel,
        deliveredJars: group.deliveredJars,
        collectedAmount: group.collectedAmount,
        dueAmount: group.dueAmount,
      });
      for (const delivery of group.items) {
        result.push({
          type: 'item',
          id: `delivery-${delivery.id}`,
          delivery,
        });
      }
    }

    return result;
  }, [deliveries, locale]);

  const customRangeLabel = useMemo(() => {
    if (!customStartDate) return t('history.filterCustom');
    const formatShort = (iso: string) =>
      parseLocalDateISO(iso).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
    if (!customEndDate || customEndDate === customStartDate) {
      return formatShort(customStartDate);
    }
    return `${formatShort(customStartDate)} – ${formatShort(customEndDate)}`;
  }, [customStartDate, customEndDate, locale, t]);

  const selectedCustomerName = useMemo(() => {
    if (selectedCustomerId === null) return null;
    return (
      customers.find((c) => c.id === selectedCustomerId)?.name ?? null
    );
  }, [customers, selectedCustomerId]);

  const activeFilterSubtitle = useMemo(() => {
    const datePart =
      filter === 'today'
        ? t('history.filterToday')
        : filter === 'week'
          ? t('history.filterWeek')
          : filter === 'month'
            ? t('history.filterMonth')
            : filter === 'custom'
              ? customRangeLabel
              : t('history.allDeliveries');
    return selectedCustomerName ? `${selectedCustomerName} • ${datePart}` : datePart;
  }, [filter, customRangeLabel, selectedCustomerName, t]);

  const handleSelectFilter = (next: HistoryFilter) => {
    if (next === 'custom') {
      setPickerVisible(true);
    } else {
      setFilter(next);
    }
  };

  const handleApplyCustomRange = (startDate: string, endDate: string) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
    setFilter('custom');
    setPickerVisible(false);
  };

  const filterChips: { key: HistoryFilter; label: string }[] = [
    { key: 'all', label: t('history.filterAll') },
    { key: 'today', label: t('history.filterToday') },
    { key: 'week', label: t('history.filterWeek') },
    { key: 'month', label: t('history.filterMonth') },
    {
      key: 'custom',
      label: filter === 'custom' ? customRangeLabel : t('history.filterCustom'),
    },
  ];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: m3Colors.onSurface }]}>
            {t('history.title')}
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {totalCount} • {activeFilterSubtitle}
          </Text>
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterScrollView}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
        >
          {/* Customer Filter Chip */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setCustomerSheetVisible(true)}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  selectedCustomerId !== null
                    ? m3Colors.primary
                    : m3Colors.surfaceContainer,
                borderColor:
                  selectedCustomerId !== null
                    ? m3Colors.primary
                    : m3Colors.outlineVariant,
              },
            ]}
          >
            <SymbolView
              name={{
                ios: 'person.fill',
                android: 'person',
                web: 'person',
              }}
              size={13}
              tintColor={
                selectedCustomerId !== null
                  ? m3Colors.onPrimary
                  : m3Colors.onSurfaceVariant
              }
            />
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    selectedCustomerId !== null
                      ? m3Colors.onPrimary
                      : m3Colors.onSurfaceVariant,
                },
              ]}
              numberOfLines={1}
            >
              {selectedCustomerName ?? t('history.allCustomers')}
            </Text>
          </TouchableOpacity>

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
                    size={13}
                    tintColor={
                      isActive
                        ? m3Colors.onPrimary
                        : m3Colors.onSurfaceVariant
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

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <LoadingIndicator size={36} color={m3Colors.primary} />
          <Text
            style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('common.loading')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={groupedListItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) =>
            item.type === 'header' ? (
              <MonthSectionHeader
                monthLabel={item.monthLabel}
                deliveredJars={item.deliveredJars}
                collectedAmount={item.collectedAmount}
                dueAmount={item.dueAmount}
              />
            ) : (
              <DeliveryHistoryCard item={item.delivery} />
            )
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[m3Colors.primary]}
              tintColor={m3Colors.primary}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <LoadingIndicator size={24} color={m3Colors.primary} />
                <Text
                  style={[
                    styles.footerText,
                    { color: m3Colors.onSurfaceVariant },
                  ]}
                >
                  {t('common.loading')}
                </Text>
              </View>
            ) : !hasMore && deliveries.length >= PAGE_SIZE ? (
              <View style={styles.footerLoader}>
                <Text
                  style={[
                    styles.footerText,
                    { color: m3Colors.onSurfaceVariant },
                  ]}
                >
                  {totalCount} • {activeFilterSubtitle}
                </Text>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyIconCircle,
                  { backgroundColor: m3Colors.surfaceContainer },
                ]}
              >
                <SymbolView
                  name={{
                    ios: 'clock.arrow.circlepath',
                    android: 'history',
                    web: 'history',
                  }}
                  size={36}
                  tintColor={m3Colors.onSurfaceVariant}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: m3Colors.onSurface }]}>
                {t('history.noRecords')}
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('history.noRecordsDesc')}
              </Text>
            </View>
          }
        />
      )}

      {/* Date & Range Picker BottomSheet */}
      <DateRangePickerSheet
        visible={pickerVisible}
        initialStartDate={customStartDate}
        initialEndDate={customEndDate}
        onDismiss={() => setPickerVisible(false)}
        onApply={handleApplyCustomRange}
      />

      {/* Customer Filter BottomSheet */}
      <CustomerFilterSheet
        visible={customerSheetVisible}
        customers={customers}
        selectedCustomerId={selectedCustomerId}
        onDismiss={() => setCustomerSheetVisible(false)}
        onSelectCustomer={(customer) =>
          setSelectedCustomerId(customer ? customer.id : null)
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  filterScrollView: {
    marginBottom: 10,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 8,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
  },
  footerText: {
    fontSize: 13,
  },
});

export default HistoryScreen;
