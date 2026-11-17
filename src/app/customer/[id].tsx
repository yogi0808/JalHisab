import { Customer, DeliveryWithCustomer } from "@/db/schema";
import { deleteCustomer, getCustomerById, getDeliveries, updateCustomer } from "@/services";
import { makePhoneCall, openWhatsAppChat } from "@/utils/communication";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CustomerDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const customerId = rawId ? parseInt(rawId, 10) : NaN;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [deliveries, setDeliveries] = useState<DeliveryWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    // Wait until router params populate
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
      const [cust, delivs] = await Promise.all([
        getCustomerById(customerId),
        getDeliveries({ customerId, limit: 10 }).catch(() => []),
      ]);
      setCustomer(cust);
      setDeliveries(delivs || []);
    } catch (err) {
      console.error("Failed to load customer details:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [rawId, customerId]);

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
    // Optimistic update
    setCustomer((prev) => (prev ? { ...prev, status: newStatus } : null));

    try {
      await updateCustomer(customer.id, { status: newStatus });
    } catch (err: any) {
      console.error("Failed to update customer status:", err);
      // Revert if error
      setCustomer((prev) => (prev ? { ...prev, status: customer.status } : null));
      Alert.alert("Error", "Could not update customer status.");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Customer",
      `Are you sure you want to delete ${customer?.name}? This will also delete their delivery history.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCustomer(customerId);
              Alert.alert("Deleted", "Customer removed successfully.", [
                {
                  text: "OK",
                  onPress: () => router.back(),
                },
              ]);
            } catch (err: any) {
              Alert.alert("Error", err.message || "Could not delete customer.");
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0284C7" />
          <Text style={styles.loadingText}>Loading customer profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!customer) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorTitle}>Customer Not Found</Text>
          <TouchableOpacity
            style={styles.backHomeBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.backHomeBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isActive = customer.status === "active";

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <SymbolView
            name={{
              ios: "chevron.left",
              android: "arrow_back",
              web: "arrow_back",
            }}
            size={20}
            tintColor="#0F172A"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer Details</Text>
        <TouchableOpacity
          style={styles.headerEditBtn}
          onPress={() => router.push(`/customer/edit/${customer.id}` as any)}
          activeOpacity={0.7}
        >
          <SymbolView
            name={{ ios: "pencil", android: "edit", web: "edit" }}
            size={16}
            tintColor="#0284C7"
          />
          <Text style={styles.headerEditBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#0284C7"
            colors={["#0284C7"]}
          />
        }
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.customerName}>{customer.name}</Text>
              {customer.phone ? (
                <Text style={styles.customerPhone}>{customer.phone}</Text>
              ) : null}
            </View>
            <View
              style={[
                styles.statusBadge,
                isActive
                  ? styles.statusActiveBadge
                  : styles.statusInactiveBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  isActive
                    ? styles.statusActiveText
                    : styles.statusInactiveText,
                ]}
              >
                {isActive ? "ACTIVE" : "INACTIVE"}
              </Text>
            </View>
          </View>

          {customer.address ? (
            <View style={styles.addressRow}>
              <SymbolView
                name={{
                  ios: "mappin.and.ellipse",
                  android: "location_on",
                  web: "location_on",
                }}
                size={16}
                tintColor="#64748B"
              />
              <Text style={styles.addressText}>{customer.address}</Text>
            </View>
          ) : null}

          {/* Status Segment Selection */}
          <View style={styles.statusSegment}>
            <TouchableOpacity
              style={[
                styles.statusSegmentOption,
                isActive && styles.statusSegmentOptionActive,
              ]}
              onPress={() => handleSetStatus("active")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.statusSegmentText,
                  isActive && styles.statusSegmentTextActive,
                ]}
              >
                Active (Receiving Orders)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusSegmentOption,
                !isActive && styles.statusSegmentOptionInactive,
              ]}
              onPress={() => handleSetStatus("inactive")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.statusSegmentText,
                  !isActive && styles.statusSegmentTextInactive,
                ]}
              >
                Inactive (Paused)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Large Call & WhatsApp Buttons */}
          <View style={styles.callWhatsAppTray}>
            <TouchableOpacity
              style={[styles.commButton, styles.callCommButton]}
              activeOpacity={0.8}
              onPress={() => makePhoneCall(customer.phone)}
            >
              <SymbolView
                name={{ ios: "phone.fill", android: "call", web: "call" }}
                size={18}
                tintColor="#FFFFFF"
              />
              <Text style={styles.callCommButtonText}>Call Customer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.commButton, styles.whatsAppCommButton]}
              activeOpacity={0.8}
              onPress={() => openWhatsAppChat(customer.phone, customer.name)}
            >
              <SymbolView
                name={{ ios: "message.fill", android: "chat", web: "chat" }}
                size={18}
                tintColor="#FFFFFF"
              />
              <Text style={styles.whatsAppCommButtonText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2x2 Key Metrics Card Grid */}
        <View style={styles.metricsGrid}>
          {/* Jar Refill Rate */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>Refill Price</Text>
              <View style={styles.metricIconPill}>
                <Text style={styles.metricRupee}>₹</Text>
              </View>
            </View>
            <Text style={styles.metricCardValue}>₹{customer.jar_price}</Text>
            <Text style={styles.metricCardCaption}>per 20L refill</Text>
          </View>

          {/* Jar 2 / Deposit Price */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>Deposit / New</Text>
              <View style={styles.metricIconPill}>
                <Text style={styles.metricRupee}>₹</Text>
              </View>
            </View>
            <Text style={styles.metricCardValue}>₹{customer.jar_price_2}</Text>
            <Text style={styles.metricCardCaption}>container rate</Text>
          </View>

          {/* Current Bottles Balance */}
          <View
            style={[
              styles.metricCard,
              customer.bottle_balance > 0 ? styles.metricCardHighlight : null,
            ]}
          >
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>Jars Held</Text>
              <SymbolView
                name={{
                  ios: "cylinder.split.1x2",
                  android: "water_bottle",
                  web: "water_bottle",
                }}
                size={16}
                tintColor="#0284C7"
              />
            </View>
            <Text style={[styles.metricCardValue, { color: "#0284C7" }]}>
              {customer.bottle_balance}
            </Text>
            <Text style={styles.metricCardCaption}>
              canisters with customer
            </Text>
          </View>

          {/* Outstanding Balance */}
          <View
            style={[
              styles.metricCard,
              customer.outstanding_balance > 0 ? styles.metricCardDue : null,
            ]}
          >
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>Due Balance</Text>
              <Text style={styles.metricRupee}>₹</Text>
            </View>
            <Text
              style={[
                styles.metricCardValue,
                customer.outstanding_balance > 0 ? { color: "#DC2626" } : null,
              ]}
            >
              ₹{customer.outstanding_balance}
            </Text>
            <Text style={styles.metricCardCaption}>
              {customer.outstanding_balance > 0
                ? "payment pending"
                : "all settled"}
            </Text>
          </View>
        </View>

        {/* Security Deposit Held */}
        <View style={styles.depositInfoCard}>
          <View style={styles.depositRow}>
            <View>
              <Text style={styles.depositTitle}>Security Deposit Balance</Text>
              <Text style={styles.depositSubtitle}>
                Refundable container deposit held
              </Text>
            </View>
            <Text style={styles.depositValue}>₹{customer.deposit_amount}</Text>
          </View>
        </View>

        {/* Recent Deliveries Ledger */}
        <View style={styles.ledgerSection}>
          <View style={styles.ledgerSectionHeader}>
            <Text style={styles.ledgerSectionTitle}>Delivery History</Text>
            <Text style={styles.ledgerCount}>{deliveries.length} records</Text>
          </View>

          {deliveries.length === 0 ? (
            <View style={styles.emptyLedger}>
              <Text style={styles.emptyLedgerText}>
                No delivery transactions recorded for this customer yet.
              </Text>
            </View>
          ) : (
            deliveries.map((deliv) => (
              <View key={deliv.id} style={styles.ledgerItem}>
                <View style={styles.ledgerItemLeft}>
                  <Text style={styles.ledgerDate}>
                    {new Date(deliv.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </Text>
                  <View style={styles.ledgerCanStats}>
                    <Text style={styles.ledgerDelivered}>
                      +{deliv.delivered_jars} Full
                    </Text>
                    <Text style={styles.ledgerReturned}>
                      -{deliv.returned_jars} Empty
                    </Text>
                  </View>
                </View>

                <View style={styles.ledgerItemRight}>
                  <Text style={styles.ledgerAmount}>₹{deliv.amount}</Text>
                  <Text style={styles.ledgerPaid}>
                    Paid: ₹{deliv.payment_received} ({deliv.payment_method})
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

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
              tintColor="#DC2626"
            />
            <Text style={styles.deleteButtonText}>Delete Customer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  headerEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  headerEditBtnText: {
    color: "#0284C7",
    fontWeight: "700",
    fontSize: 13,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  customerName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  customerPhone: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },
  statusSegment: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  statusSegmentOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  statusSegmentOptionActive: {
    backgroundColor: "#ECFDF5",
    borderColor: "#10B981",
  },
  statusSegmentOptionInactive: {
    backgroundColor: "#F1F5F9",
    borderColor: "#94A3B8",
  },
  statusSegmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    textAlign: "center",
  },
  statusSegmentTextActive: {
    color: "#047857",
    fontWeight: "700",
  },
  statusSegmentTextInactive: {
    color: "#475569",
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusActiveBadge: {
    backgroundColor: "#ECFDF5",
  },
  statusInactiveBadge: {
    backgroundColor: "#F1F5F9",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  statusActiveText: {
    color: "#047857",
  },
  statusInactiveText: {
    color: "#64748B",
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  addressText: {
    fontSize: 14,
    color: "#475569",
    flex: 1,
    lineHeight: 20,
  },
  callWhatsAppTray: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  commButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: 10,
    gap: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  callCommButton: {
    backgroundColor: "#0284C7",
  },
  callCommButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  whatsAppCommButton: {
    backgroundColor: "#25D366",
  },
  whatsAppCommButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
  },
  metricCardHighlight: {
    backgroundColor: "#F0F9FF",
    borderColor: "#BAE6FD",
  },
  metricCardDue: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  metricCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  metricCardLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  metricIconPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  metricRupee: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0284C7",
  },
  metricCardValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  metricCardCaption: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 2,
  },
  depositInfoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
  },
  depositRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  depositTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  depositSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  depositValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0284C7",
  },
  ledgerSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
  },
  ledgerSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  ledgerSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  ledgerCount: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  emptyLedger: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyLedgerText: {
    fontSize: 13,
    color: "#94A3B8",
    textAlign: "center",
  },
  ledgerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  ledgerItemLeft: {
    gap: 4,
  },
  ledgerDate: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
  },
  ledgerCanStats: {
    flexDirection: "row",
    gap: 8,
  },
  ledgerDelivered: {
    fontSize: 12,
    fontWeight: "700",
    color: "#047857",
  },
  ledgerReturned: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  ledgerItemRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  ledgerAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  ledgerPaid: {
    fontSize: 11,
    color: "#64748B",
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
    color: "#DC2626",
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
    color: "#64748B",
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  backHomeBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#0284C7",
  },
  backHomeBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
