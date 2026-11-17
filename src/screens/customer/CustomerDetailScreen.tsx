import { AlertDialog, Button, LoadingIndicator } from "@/components/ui";
import { Customer, DeliveryWithCustomer } from "@/db/schema";
import { useAlertDialog } from "@/hooks/useAlertDialog";
import {
  deleteCustomer,
  getCustomerById,
  getDeliveries,
  getDeliveryCount,
  updateCustomer,
} from "@/services";
import { useM3Colors } from "@/theme";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BalanceCard,
  CustomerHeader,
  CustomerProfileCard,
  DeliveryHistoryList,
} from "./components";

const PAGE_SIZE = 20;

export interface CustomerDetailScreenProps {
  customerId?: number;
}

export function CustomerDetailScreen({
  customerId: propCustomerId,
}: CustomerDetailScreenProps = {}) {
  const m3Colors = useM3Colors();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId =
    propCustomerId !== undefined
      ? String(propCustomerId)
      : Array.isArray(params.id)
        ? params.id[0]
        : params.id;
  const customerId =
    propCustomerId !== undefined
      ? propCustomerId
      : rawId
        ? parseInt(rawId, 10)
        : NaN;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [deliveries, setDeliveries] = useState<DeliveryWithCustomer[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const isFetchingMore = useRef(false);

  const { showAlert, alertProps } = useAlertDialog();

  const loadData = useCallback(async () => {
    if (!rawId) {
      return;
    }

    if (isNaN(customerId) || customerId <= 0) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setLoading(true);
      const [cust, delivs, count] = await Promise.all([
        getCustomerById(customerId),
        getDeliveries({ customerId, limit: PAGE_SIZE, offset: 0 }).catch(
          () => [],
        ),
        getDeliveryCount({ customerId }).catch(() => 0),
      ]);
      setCustomer(cust);
      setDeliveries(delivs || []);
      setTotalRecords(count);
      setHasMore((delivs || []).length < count);
    } catch (err) {
      console.error("Failed to load customer details:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [rawId, customerId]);

  const loadMoreDeliveries = useCallback(async () => {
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
        customerId,
        limit: PAGE_SIZE,
        offset: deliveries.length,
      });

      if (nextBatch && nextBatch.length > 0) {
        setDeliveries((prev) => {
          const combined = [...prev, ...nextBatch];
          setHasMore(combined.length < totalRecords);
          return combined;
        });
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to load more deliveries for customer:", err);
    } finally {
      setLoadingMore(false);
      isFetchingMore.current = false;
    }
  }, [
    hasMore,
    loading,
    refreshing,
    loadingMore,
    customerId,
    deliveries.length,
    totalRecords,
  ]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isNearBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 150;
    if (isNearBottom && hasMore && !loadingMore && !loading && !refreshing) {
      loadMoreDeliveries();
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const handleSetStatus = async (newStatus: "active" | "inactive") => {
    if (!customer || customer.status === newStatus) return;
    setCustomer((prev) => (prev ? { ...prev, status: newStatus } : null));

    try {
      await updateCustomer(customer.id, { status: newStatus });
    } catch (err: any) {
      console.error("Failed to update customer status:", err);
      setCustomer((prev) =>
        prev ? { ...prev, status: customer.status } : null,
      );
      showAlert({
        title: "Error",
        message: "Could not update customer status.",
        confirmText: "OK",
        dismissText: "Close",
      });
    }
  };

  const handleDelete = () => {
    showAlert({
      title: "Delete Customer",
      message: `Are you sure you want to delete ${customer?.name}? This will also delete their delivery history.`,
      confirmText: "Delete",
      dismissText: "Cancel",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteCustomer(customerId);
          showAlert({
            title: "Deleted",
            message: "Customer removed successfully.",
            confirmText: "OK",
            dismissText: "Close",
            onConfirm: () => router.back(),
            onDismiss: () => router.back(),
          });
        } catch (err: any) {
          showAlert({
            title: "Error",
            message: err.message || "Could not delete customer.",
            confirmText: "OK",
            dismissText: "Close",
          });
        }
      },
    });
  };

  if (loading) {
    return (
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
      >
        <View style={styles.centerContainer}>
          <LoadingIndicator size={48} color={m3Colors.primary} />
          <Text
            style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}
          >
            Loading customer profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!customer) {
    return (
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
      >
        <View style={styles.centerContainer}>
          <Text style={[styles.errorTitle, { color: m3Colors.onSurface }]}>
            Customer Not Found
          </Text>
          <Button
            label="Go Back"
            onPress={() => router.back()}
            style={{ marginTop: 12 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
    >
      {/* Header Bar */}
      <CustomerHeader customerId={customer.id} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={m3Colors.primary}
            colors={[m3Colors.primary]}
          />
        }
      >
        {/* Profile Card */}
        <CustomerProfileCard
          customer={customer}
          onStatusChange={handleSetStatus}
        />

        {/* 2x2 Key Metrics & Security Deposit */}
        <BalanceCard customer={customer} />

        {/* Recent Deliveries Ledger */}
        <DeliveryHistoryList
          deliveries={deliveries}
          totalRecords={totalRecords}
          hasMore={hasMore}
          loadingMore={loadingMore}
          onLoadMore={loadMoreDeliveries}
          pageSize={PAGE_SIZE}
        />

        {/* Delete Customer Section */}
        <View style={styles.deleteSection}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <SymbolView
              name={{ ios: "trash.fill", android: "delete", web: "delete" }}
              size={16}
              tintColor={m3Colors.error}
            />
            <Text style={[styles.deleteButtonText, { color: m3Colors.error }]}>
              Delete Customer
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Material 3 Native Alert Dialog */}
      <AlertDialog {...alertProps} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  deleteSection: {
    marginTop: 8,
    alignItems: "center",
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  deleteButtonText: {
    fontWeight: "600",
    fontSize: 14,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
});

export default CustomerDetailScreen;
