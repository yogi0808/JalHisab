import React, { useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  LayoutAnimation,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Customer, DashboardStats } from '@/db/schema';
import {
  createDelivery,
  getCustomers,
  getDashboardStats,
  getTodayCustomerDeliveries,
  getTodayStock,
  setTodayStock,
} from '@/services';
import { DEFAULT_MAX_INT_VALUE } from '@/utils/numberInput';
import { AlertDialog, LoadingIndicator } from '@/components/ui';
import { useAlertDialog } from '@/hooks/useAlertDialog';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import DashboardHeader from './components/DashboardHeader';
import CustomerDeliveryCard from './components/CustomerDeliveryCard';
import StockModal from './components/StockModal';

export function HomeScreen() {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();
  const { showAlert, alertProps } = useAlertDialog();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    deliveredJarsToday: 0,
    returnedJarsToday: 0,
    totalBottleBalance: 0,
    collectedRevenueToday: 0,
    openingStockToday: null,
    remainingStockToday: null,
  });
  const [todayCounts, setTodayCounts] = useState<
    Record<number, { deliveredToday: number; returnedToday: number }>
  >({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Staged entry per customer (before saving to database)
  const [stagedMap, setStagedMap] = useState<
    Record<number, { full: number; empty: number; isCash: boolean }>
  >({});
  const [savingMap, setSavingMap] = useState<Record<number, boolean>>({});

  // Day Activation / Stock Setup Modal State
  const [stockModalVisible, setStockModalVisible] = useState(false);
  const [hasPromptedToday, setHasPromptedToday] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [allCustomers, currentStats, todayDeliveries, currentStock] =
        await Promise.all([
          getCustomers({ status: 'active' }),
          getDashboardStats(),
          getTodayCustomerDeliveries(),
          getTodayStock(),
        ]);

      setCustomers(allCustomers);
      setStats(currentStats);
      setTodayCounts(todayDeliveries);

      // Auto-trigger Day Activation modal if opening stock has not been set today yet
      if (!currentStock && !hasPromptedToday) {
        setStockModalVisible(true);
        setHasPromptedToday(true);
      }
    } catch (err) {
      console.error('Failed to load home screen data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [hasPromptedToday]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const handleSaveStock = async (validStock: number) => {
    try {
      await setTodayStock(validStock);
      setStockModalVisible(false);
      await loadData();
    } catch (err) {
      console.error('Failed to set today stock:', err);
      showAlert({
        title: t('common.error'),
        message: t('alerts.error'),
        confirmText: t('common.ok'),
      });
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const query = searchQuery.toLowerCase().trim();
    return customers.filter((c) => {
      const matchesName = c.name.toLowerCase().includes(query);
      const matchesPhone = c.phone
        ? c.phone.toLowerCase().includes(query)
        : false;
      const matchesAddress = c.address
        ? c.address.toLowerCase().includes(query)
        : false;
      return matchesName || matchesPhone || matchesAddress;
    });
  }, [customers, searchQuery]);

  const totalStagedFullDelta = useMemo(() => {
    return Object.entries(stagedMap).reduce((sum, [idStr, staged]) => {
      const cid = Number(idStr);
      const saved = todayCounts[cid]?.deliveredToday ?? 0;
      return sum + Math.max(0, staged.full - saved);
    }, 0);
  }, [stagedMap, todayCounts]);

  // Adjust staged counts locally (starts from today's saved count)
  const handleStepStaged = (
    customerId: number,
    type: 'full' | 'empty',
    delta: 1 | -1
  ) => {
    const currentCustomer = customers.find((c) => c.id === customerId);
    const saved = todayCounts[customerId] || {
      deliveredToday: 0,
      returnedToday: 0,
    };
    const current = stagedMap[customerId] || {
      full: saved.deliveredToday,
      empty: saved.returnedToday,
      isCash: true,
    };

    if (
      type === 'full' &&
      delta === 1 &&
      stats.remainingStockToday !== null
    ) {
      const availableStock = Math.max(
        0,
        stats.remainingStockToday - totalStagedFullDelta
      );
      if (availableStock <= 0) {
        showAlert({
          title: t('home.insufficientStockTitle'),
          message: t('home.insufficientStockMsg', {
            count: stats.remainingStockToday,
          }),
          confirmText: t('common.ok'),
        });
        return;
      }
    }

    if (type === 'full' && delta === -1 && currentCustomer) {
      const nextDeltaFull = current.full - 1 - saved.deliveredToday;
      const currentDeltaEmpty = current.empty - saved.returnedToday;
      if (currentCustomer.bottle_balance + nextDeltaFull - currentDeltaEmpty < 0) {
        showAlert({
          title: t('home.minFullTitle'),
          message: t('home.minFullMsg'),
          confirmText: t('common.ok'),
        });
        return;
      }
    }

    if (type === 'empty' && delta === 1 && currentCustomer) {
      const currentDeltaFull = current.full - saved.deliveredToday;
      const nextDeltaEmpty = current.empty + 1 - saved.returnedToday;
      const maxReturnable = Math.max(
        0,
        currentCustomer.bottle_balance + currentDeltaFull
      );
      if (nextDeltaEmpty > maxReturnable) {
        showAlert({
          title: t('home.maxReturnTitle'),
          message: t('home.maxReturnMsg', { max: maxReturnable }),
          confirmText: t('common.ok'),
        });
        return;
      }
    }

    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {}

    setStagedMap((prev) => {
      const prevSaved = todayCounts[customerId] || {
        deliveredToday: 0,
        returnedToday: 0,
      };
      const prevCurrent = prev[customerId] || {
        full: prevSaved.deliveredToday,
        empty: prevSaved.returnedToday,
        isCash: true,
      };

      const newFull =
        type === 'full'
          ? Math.min(DEFAULT_MAX_INT_VALUE, Math.max(0, prevCurrent.full + delta))
          : prevCurrent.full;
      const newEmpty =
        type === 'empty'
          ? Math.min(DEFAULT_MAX_INT_VALUE, Math.max(0, prevCurrent.empty + delta))
          : prevCurrent.empty;

      // If counts match saved counts for today, collapse staged edit
      if (
        newFull === prevSaved.deliveredToday &&
        newEmpty === prevSaved.returnedToday
      ) {
        const next = { ...prev };
        delete next[customerId];
        return next;
      }

      return {
        ...prev,
        [customerId]: {
          ...prevCurrent,
          full: newFull,
          empty: newEmpty,
        },
      };
    });
  };

  const handleSetStaged = (
    customerId: number,
    type: 'full' | 'empty',
    value: number
  ): number => {
    const currentCustomer = customers.find((c) => c.id === customerId);
    const saved = todayCounts[customerId] || {
      deliveredToday: 0,
      returnedToday: 0,
    };
    const current = stagedMap[customerId] || {
      full: saved.deliveredToday,
      empty: saved.returnedToday,
      isCash: true,
    };

    let target = Math.min(DEFAULT_MAX_INT_VALUE, Math.max(0, Math.floor(value)));

    if (type === 'full' && currentCustomer) {
      const currentDeltaEmpty = current.empty - saved.returnedToday;
      const minDeltaFull = currentDeltaEmpty - currentCustomer.bottle_balance;
      const minAllowedFull = Math.max(0, saved.deliveredToday + minDeltaFull);

      if (target < minAllowedFull) {
        showAlert({
          title: t('home.minFullTitle'),
          message: t('home.minFullMsg'),
          confirmText: t('common.ok'),
        });
        target = minAllowedFull;
      }
    }

    if (type === 'full' && stats.remainingStockToday !== null) {
      const thisCustomerStagedDelta = Math.max(
        0,
        current.full - saved.deliveredToday
      );
      const otherCustomersStagedDelta = Math.max(
        0,
        totalStagedFullDelta - thisCustomerStagedDelta
      );
      const availableForThisCustomer = Math.max(
        0,
        stats.remainingStockToday - otherCustomersStagedDelta
      );
      const maxAllowedFull = saved.deliveredToday + availableForThisCustomer;

      if (target > maxAllowedFull) {
        showAlert({
          title: t('home.insufficientStockTitle'),
          message: t('home.insufficientStockMsg', {
            count: stats.remainingStockToday,
          }),
          confirmText: t('common.ok'),
        });
        target = maxAllowedFull;
      }
    }

    if (type === 'empty' && currentCustomer) {
      const currentDeltaFull = current.full - saved.deliveredToday;
      const maxReturnable = Math.max(
        0,
        currentCustomer.bottle_balance + currentDeltaFull
      );
      const maxAllowedEmpty = saved.returnedToday + maxReturnable;

      if (target > maxAllowedEmpty) {
        showAlert({
          title: t('home.maxReturnTitle'),
          message: t('home.maxReturnMsg', { max: maxReturnable }),
          confirmText: t('common.ok'),
        });
        target = maxAllowedEmpty;
      }
    }

    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {}

    setStagedMap((prev) => {
      const prevSaved = todayCounts[customerId] || {
        deliveredToday: 0,
        returnedToday: 0,
      };
      const prevCurrent = prev[customerId] || {
        full: prevSaved.deliveredToday,
        empty: prevSaved.returnedToday,
        isCash: true,
      };

      const newFull = type === 'full' ? target : prevCurrent.full;
      const newEmpty = type === 'empty' ? target : prevCurrent.empty;

      if (
        newFull === prevSaved.deliveredToday &&
        newEmpty === prevSaved.returnedToday
      ) {
        const next = { ...prev };
        delete next[customerId];
        return next;
      }

      return {
        ...prev,
        [customerId]: {
          ...prevCurrent,
          full: newFull,
          empty: newEmpty,
        },
      };
    });

    return target;
  };

  const handleTogglePaymentMode = (customerId: number, isCash: boolean) => {
    setStagedMap((prev) => {
      const saved = todayCounts[customerId] || {
        deliveredToday: 0,
        returnedToday: 0,
      };
      const current = prev[customerId] || {
        full: saved.deliveredToday,
        empty: saved.returnedToday,
        isCash: true,
      };
      return {
        ...prev,
        [customerId]: {
          ...current,
          isCash,
        },
      };
    });
  };

  const handleDiscardStaged = (customerId: number) => {
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {}

    setStagedMap((prev) => {
      const next = { ...prev };
      delete next[customerId];
      return next;
    });
  };

  // Save single consolidated entry to the database
  const handleSaveDelivery = async (customerId: number) => {
    const saved = todayCounts[customerId] || {
      deliveredToday: 0,
      returnedToday: 0,
    };
    const staged = stagedMap[customerId];
    if (!staged) return;

    const deltaFull = staged.full - saved.deliveredToday;
    const deltaEmpty = staged.empty - saved.returnedToday;
    if (deltaFull === 0 && deltaEmpty === 0) return;

    if (
      deltaFull > 0 &&
      stats.remainingStockToday !== null &&
      deltaFull > stats.remainingStockToday
    ) {
      showAlert({
        title: t('home.insufficientStockTitle'),
        message: t('home.insufficientStockMsg', {
          count: stats.remainingStockToday,
        }),
        confirmText: t('common.ok'),
      });
      return;
    }

    const currentCustomer = customers.find((c) => c.id === customerId);
    if (!currentCustomer) return;

    if (currentCustomer.bottle_balance + deltaFull - deltaEmpty < 0) {
      showAlert({
        title: t('home.minFullTitle'),
        message: t('home.minFullMsg'),
        confirmText: t('common.ok'),
      });
      return;
    }

    const maxReturnable = Math.max(
      0,
      currentCustomer.bottle_balance + deltaFull
    );
    if (deltaEmpty > maxReturnable) {
      showAlert({
        title: t('home.maxReturnTitle'),
        message: t('home.maxReturnMsg', { max: maxReturnable }),
        confirmText: t('common.ok'),
      });
      return;
    }

    const totalAmount = deltaFull > 0 ? deltaFull * currentCustomer.jar_price : 0;
    const paymentReceived =
      deltaFull > 0 && staged.isCash ? totalAmount : 0;
    const paymentMethod =
      deltaFull > 0 ? (staged.isCash ? 'cash' : 'credit') : 'cash';

    setSavingMap((prev) => ({ ...prev, [customerId]: true }));

    // Optimistic instantaneous UI update for summary and customer counts
    setStats((prev) => {
      const updatedDelivered = Math.max(0, prev.deliveredJarsToday + deltaFull);
      const updatedRemaining =
        prev.openingStockToday !== null
          ? Math.max(0, prev.openingStockToday - updatedDelivered)
          : null;
      return {
        ...prev,
        deliveredJarsToday: updatedDelivered,
        returnedJarsToday: Math.max(0, prev.returnedJarsToday + deltaEmpty),
        totalBottleBalance: prev.totalBottleBalance + (deltaFull - deltaEmpty),
        collectedRevenueToday: Math.max(
          0,
          prev.collectedRevenueToday + paymentReceived
        ),
        remainingStockToday: updatedRemaining,
      };
    });

    setTodayCounts((prev) => ({
      ...prev,
      [customerId]: {
        deliveredToday: staged.full,
        returnedToday: staged.empty,
      },
    }));

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              bottle_balance: c.bottle_balance + (deltaFull - deltaEmpty),
              outstanding_balance: Math.max(
                0,
                c.outstanding_balance + (totalAmount - paymentReceived)
              ),
            }
          : c
      )
    );

    try {
      const isCorrection = deltaFull < 0 || deltaEmpty < 0;
      const notes = isCorrection
        ? `Correction logged (${deltaFull} full, ${deltaEmpty} empty)`
        : `Delivery logged (+${deltaFull} full, +${deltaEmpty} empty)`;

      await createDelivery({
        customer_id: customerId,
        delivered_jars: deltaFull,
        returned_jars: deltaEmpty,
        amount: totalAmount,
        payment_received: paymentReceived,
        payment_method: paymentMethod,
        notes,
      });

      try {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      } catch {}

      setStagedMap((prev) => {
        const next = { ...prev };
        delete next[customerId];
        return next;
      });

      await loadData();
    } catch (err) {
      console.error('Failed to save delivery entry:', err);
      showAlert({
        title: t('common.error'),
        message: t('alerts.error'),
        confirmText: t('common.ok'),
      });
      await loadData();
    } finally {
      setSavingMap((prev) => {
        const next = { ...prev };
        delete next[customerId];
        return next;
      });
    }
  };

  const todayFormatted = useMemo(() => {
    const locale =
      language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';
    return new Date().toLocaleDateString(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }, [language]);

  if (loading && !refreshing) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
      >
        <View style={styles.loadingContainer}>
          <LoadingIndicator size={36} color={m3Colors.primary} />
          <Text
            style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('common.loading')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
    >
      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <CustomerDeliveryCard
            item={item}
            savedToday={todayCounts[item.id]}
            staged={stagedMap[item.id]}
            isSaving={savingMap[item.id]}
            onStepStaged={handleStepStaged}
            onSetStaged={handleSetStaged}
            onTogglePaymentMode={handleTogglePaymentMode}
            onDiscardStaged={handleDiscardStaged}
            onSaveDelivery={handleSaveDelivery}
          />
        )}
        ListHeaderComponent={
          <DashboardHeader
            stats={stats}
            todayFormatted={todayFormatted}
            customerCount={filteredCustomers.length}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            onOpenStockModal={() => setStockModalVisible(true)}
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[m3Colors.primary]}
            tintColor={m3Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: m3Colors.surfaceContainerHigh },
              ]}
            >
              <SymbolView
                name={{
                  ios: 'person.crop.circle.badge.plus',
                  android: 'person_add',
                  web: 'person_add',
                }}
                size={36}
                tintColor={m3Colors.outline}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: m3Colors.onSurface }]}>
              {searchQuery
                ? t('home.noCustomersFound')
                : t('home.noActiveCustomers')}
            </Text>
            <Text
              style={[
                styles.emptySubtitle,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {searchQuery
                ? t('customer.noSearchResults')
                : t('customer.noCustomersDesc')}
            </Text>
            {!searchQuery && (
              <TouchableOpacity
                style={[
                  styles.emptyAddButton,
                  { backgroundColor: m3Colors.primary },
                ]}
                activeOpacity={0.8}
                onPress={() => router.push('/customer/new')}
              >
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  size={16}
                  tintColor={m3Colors.onPrimary}
                />
                <Text
                  style={[
                    styles.emptyAddButtonText,
                    { color: m3Colors.onPrimary },
                  ]}
                >
                  {t('customer.addCustomer')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Day Activation / Opening Stock Modal */}
      <StockModal
        visible={stockModalVisible}
        onDismiss={() => setStockModalVisible(false)}
        initialStock={stats.openingStockToday}
        onSaveStock={handleSaveStock}
      />

      {/* Native Alert Dialog */}
      <AlertDialog {...alertProps} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 32,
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
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyAddButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

export default HomeScreen;
