import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  getDeliveries,
  getDeliveryCount,
  getDeliveryMetrics,
  deleteDelivery,
} from '@/services';
import { DeliveryWithCustomer } from '@/db/schema';
import { AlertDialog, LoadingIndicator } from '@/components/ui';
import { useAlertDialog } from '@/hooks/useAlertDialog';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import DeliveryHistoryCard from './components/DeliveryHistoryCard';

type HistoryFilter = 'all' | 'today';

const PAGE_SIZE = 20;

export function HistoryScreen() {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const { showAlert, alertProps } = useAlertDialog();

  const [deliveries, setDeliveries] = useState<DeliveryWithCustomer[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [summaryMetrics, setSummaryMetrics] = useState({
    delivered: 0,
    returned: 0,
    collected: 0,
  });
  const isFetchingMore = useRef(false);

  const fetchHistory = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const isTodayFilter = filter === 'today';
        const [data, count, metrics] = await Promise.all([
          getDeliveries({
            isToday: isTodayFilter,
            limit: PAGE_SIZE,
            offset: 0,
          }),
          getDeliveryCount({ isToday: isTodayFilter }),
          getDeliveryMetrics({ isToday: isTodayFilter }),
        ]);
        setDeliveries(data);
        setTotalCount(count);
        setSummaryMetrics(metrics);
        setHasMore(data.length < count);
      } catch (err) {
        console.error('Failed to fetch delivery history:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory])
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
      const isTodayFilter = filter === 'today';
      const nextBatch = await getDeliveries({
        isToday: isTodayFilter,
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
    filter,
    deliveries.length,
    totalCount,
  ]);

  const handleDeleteDelivery = (item: DeliveryWithCustomer) => {
    showAlert({
      title: t('history.deleteDeliveryTitle'),
      message: `${t('history.deleteDeliveryMsg')} (${item.customer_name})`,
      confirmText: t('common.delete'),
      dismissText: t('common.cancel'),
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteDelivery(item.id);
          fetchHistory();
        } catch (err) {
          console.error('Failed to delete delivery:', err);
          showAlert({
            title: t('common.error'),
            message: t('alerts.error'),
            confirmText: t('common.ok'),
          });
        }
      },
    });
  };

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
            {totalCount} • {filter === 'today' ? t('history.filterToday') : t('history.allDeliveries')}
          </Text>
        </View>

        {/* Filter Toggle */}
        <View
          style={[
            styles.filterSegment,
            { backgroundColor: m3Colors.surfaceContainer },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              filter === 'all' && [
                styles.segmentBtnActive,
                { backgroundColor: m3Colors.surfaceContainerLowest },
              ],
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    filter === 'all'
                      ? m3Colors.primary
                      : m3Colors.onSurfaceVariant,
                },
                filter === 'all' && styles.segmentTextActive,
              ]}
            >
              {t('history.filterAll')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              filter === 'today' && [
                styles.segmentBtnActive,
                { backgroundColor: m3Colors.surfaceContainerLowest },
              ],
            ]}
            onPress={() => setFilter('today')}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    filter === 'today'
                      ? m3Colors.primary
                      : m3Colors.onSurfaceVariant,
                },
                filter === 'today' && styles.segmentTextActive,
              ]}
            >
              {t('history.filterToday')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Metric Summary Cards */}
      <View style={styles.metricsRow}>
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardTop}>
            <SymbolView
              name={{
                ios: 'drop.fill',
                android: 'water_drop',
                web: 'water_drop',
              }}
              size={14}
              tintColor={m3Colors.primary}
            />
            <Text
              style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}
              numberOfLines={1}
            >
              {t('history.totalDelivered')}
            </Text>
          </View>
          <Text
            style={[styles.metricValue, { color: m3Colors.primary }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            +{summaryMetrics.delivered}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
            numberOfLines={1}
          >
            {t('delivery.fullJars')}
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardTop}>
            <SymbolView
              name={{
                ios: 'arrow.down.circle.fill',
                android: 'download',
                web: 'download',
              }}
              size={14}
              tintColor="#D97706"
            />
            <Text
              style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}
              numberOfLines={1}
            >
              {t('history.emptyReturned')}
            </Text>
          </View>
          <Text
            style={[styles.metricValue, { color: '#D97706' }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            -{summaryMetrics.returned}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
            numberOfLines={1}
          >
            {t('delivery.emptyJars')}
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: m3Colors.surfaceContainerLowest,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.metricCardTop}>
            <SymbolView
              name={{
                ios: 'indianrupeesign.circle.fill',
                android: 'payments',
                web: 'payments',
              }}
              size={14}
              tintColor={m3Colors.tertiary}
            />
            <Text
              style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}
              numberOfLines={1}
            >
              {t('history.cashCollected')}
            </Text>
          </View>
          <Text
            style={[styles.metricValue, { color: m3Colors.tertiary }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            ₹{summaryMetrics.collected}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
            numberOfLines={1}
          >
            {t('home.payment')}
          </Text>
        </View>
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
          data={deliveries}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <DeliveryHistoryCard item={item} onDelete={handleDeleteDelivery} />
          )}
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
                  {totalCount} • {t('history.allDeliveries')}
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

      {/* Native Alert Dialog */}
      <AlertDialog {...alertProps} />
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
    paddingBottom: 8,
  },
  headerTitleContainer: {
    flex: 1,
    marginRight: 8,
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
  filterSegment: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 2,
  },
  segmentBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  segmentBtnActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
  },
  segmentTextActive: {
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: 0,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  metricCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  metricLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  metricCaption: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 10,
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
