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
import { useM3Colors } from '@/theme';
import DeliveryHistoryCard from './components/DeliveryHistoryCard';

type HistoryFilter = 'all' | 'today';

const PAGE_SIZE = 20;

export function HistoryScreen() {
  const m3Colors = useM3Colors();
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
      title: 'Delete History Entry',
      message: `Delete entry for ${item.customer_name}? This will adjust their jar and ledger balance.`,
      confirmText: 'Delete',
      dismissText: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteDelivery(item.id);
          fetchHistory();
        } catch (err) {
          console.error('Failed to delete delivery:', err);
          showAlert({
            title: 'Error',
            message: 'Could not delete entry.',
            confirmText: 'OK',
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
        <View>
          <Text style={[styles.headerTitle, { color: m3Colors.onSurface }]}>
            Delivery History
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {totalCount} {totalCount === 1 ? 'entry' : 'entries'} logged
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
              All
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
              Today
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
            >
              Delivered
            </Text>
          </View>
          <Text style={[styles.metricValue, { color: m3Colors.primary }]}>
            +{summaryMetrics.delivered}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
          >
            Full Jars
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
            >
              Returned
            </Text>
          </View>
          <Text style={[styles.metricValue, { color: '#D97706' }]}>
            -{summaryMetrics.returned}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
          >
            Empty Jars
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
            >
              Collected
            </Text>
          </View>
          <Text style={[styles.metricValue, { color: m3Colors.tertiary }]}>
            ₹{summaryMetrics.collected}
          </Text>
          <Text
            style={[styles.metricCaption, { color: m3Colors.onSurfaceVariant }]}
          >
            Payments
          </Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <LoadingIndicator size={36} color={m3Colors.primary} />
          <Text
            style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}
          >
            Loading history...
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
                  Loading more records...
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
                  All {totalCount} records loaded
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
                {filter === 'today'
                  ? 'No deliveries today'
                  : 'No history records yet'}
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {filter === 'today'
                  ? 'Deliveries logged today will appear here automatically.'
                  : 'Deliveries and empty jar returns made from the Home page will appear here automatically.'}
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
