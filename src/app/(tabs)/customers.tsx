import React, { useState, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { getCustomers } from '@/services';
import { Customer } from '@/db/schema';
import { makePhoneCall, openWhatsAppChat } from '@/utils/communication';

type FilterType = 'all' | 'active' | 'inactive' | 'has_bottles' | 'has_due';

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const fetchCustomers = useCallback(async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCustomers();
    }, [fetchCustomers])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      // Search query filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = c.name.toLowerCase().includes(query);
        const matchesPhone = c.phone ? c.phone.toLowerCase().includes(query) : false;
        const matchesAddress = c.address ? c.address.toLowerCase().includes(query) : false;
        if (!matchesName && !matchesPhone && !matchesAddress) {
          return false;
        }
      }

      // Category filter
      if (activeFilter === 'active') return c.status === 'active';
      if (activeFilter === 'inactive') return c.status === 'inactive';
      if (activeFilter === 'has_bottles') return c.bottle_balance > 0;
      if (activeFilter === 'has_due') return c.outstanding_balance > 0;
      return true;
    });
  }, [customers, searchQuery, activeFilter]);

  const renderCustomerCard = ({ item }: { item: Customer }) => {
    const isActive = item.status === 'active';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => router.push(`/customer/${item.id}` as any)}
      >
        {/* Card Header: Name and Status */}
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.customerName} numberOfLines={1}>
              {item.name}
            </Text>
            {item.phone ? (
              <Text style={styles.customerPhone} numberOfLines={1}>
                {item.phone}
              </Text>
            ) : null}
          </View>
          <View
            style={[
              styles.statusBadge,
              isActive ? styles.statusActiveBadge : styles.statusInactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isActive ? styles.statusActiveText : styles.statusInactiveText,
              ]}
            >
              {isActive ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
        </View>

        {/* Short Address */}
        {item.address ? (
          <View style={styles.addressRow}>
            <SymbolView
              name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
              size={14}
              tintColor="#64748B"
            />
            <Text style={styles.addressText} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
        ) : null}

        {/* Pricing & Balance Metrics */}
        <View style={styles.metricsRow}>
          {/* Jar Refill Price */}
          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>Refill</Text>
            <Text style={styles.metricValue}>₹{item.jar_price}</Text>
          </View>

          {/* Jar 2 / Deposit Price */}
          {item.jar_price_2 > 0 ? (
            <View style={styles.metricPill}>
              <Text style={styles.metricLabel}>Deposit</Text>
              <Text style={styles.metricValue}>₹{item.jar_price_2}</Text>
            </View>
          ) : null}

          {/* Bottles Held */}
          <View
            style={[
              styles.metricPill,
              item.bottle_balance > 0 ? styles.bottlesPositivePill : null,
            ]}
          >
            <Text
              style={[
                styles.metricLabel,
                item.bottle_balance > 0 ? styles.bottlesPositiveLabel : null,
              ]}
            >
              Jars
            </Text>
            <Text
              style={[
                styles.metricValue,
                item.bottle_balance > 0 ? styles.bottlesPositiveValue : null,
              ]}
            >
              {item.bottle_balance}
            </Text>
          </View>

          {/* Due Balance if > 0 */}
          {item.outstanding_balance > 0 ? (
            <View style={[styles.metricPill, styles.duePill]}>
              <Text style={[styles.metricLabel, styles.dueLabel]}>Due</Text>
              <Text style={[styles.metricValue, styles.dueValue]}>
                ₹{item.outstanding_balance}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Action Buttons: Call & WhatsApp */}
        <View style={styles.actionTray}>
          <TouchableOpacity
            style={[styles.actionButton, styles.callButton]}
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation();
              makePhoneCall(item.phone);
            }}
          >
            <SymbolView
              name={{ ios: 'phone.fill', android: 'call', web: 'call' }}
              size={15}
              tintColor="#0284C7"
            />
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.whatsAppButton]}
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation();
              openWhatsAppChat(item.phone, item.name);
            }}
          >
            <SymbolView
              name={{ ios: 'message.fill', android: 'chat', web: 'chat' }}
              size={15}
              tintColor="#047857"
            />
            <Text style={styles.whatsAppButtonText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Customers</Text>
          <Text style={styles.headerSubtitle}>
            {filteredCustomers.length} {filteredCustomers.length === 1 ? 'customer' : 'customers'}
          </Text>
        </View>

        {/* Add Customer Button */}
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.8}
          onPress={() => router.push('/customer/new')}
        >
          <SymbolView
            name={{ ios: 'plus', android: 'add', web: 'add' }}
            size={16}
            tintColor="#FFFFFF"
          />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          size={18}
          tintColor="#64748B"
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search name, phone, address..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
            <SymbolView
              name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
              size={18}
              tintColor="#94A3B8"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'inactive', label: 'Inactive' },
            { key: 'has_bottles', label: 'Has Jars' },
            { key: 'has_due', label: 'Has Due' },
          ] as { key: FilterType; label: string }[]
        ).map((tab) => {
          const isSelected = activeFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.filterChip, isSelected && styles.filterChipActive]}
              onPress={() => setActiveFilter(tab.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Customer List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0284C7" />
          <Text style={styles.loadingText}>Loading customers...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredCustomers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCustomerCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0284C7"
              colors={['#0284C7']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <SymbolView
                  name={{ ios: 'person.slash.fill', android: 'person_off', web: 'person_off' }}
                  size={36}
                  tintColor="#94A3B8"
                />
              </View>
              <Text style={styles.emptyTitle}>No Customers Found</Text>
              <Text style={styles.emptyDescription}>
                {searchQuery || activeFilter !== 'all'
                  ? 'No customers match your search or filter criteria.'
                  : 'Get started by creating your first water delivery customer.'}
              </Text>
              <TouchableOpacity
                style={styles.emptyAddButton}
                activeOpacity={0.8}
                onPress={() => router.push('/customer/new')}
              >
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  size={16}
                  tintColor="#FFFFFF"
                />
                <Text style={styles.emptyAddButtonText}>Add New Customer</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 10,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#0F172A',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  customerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  customerPhone: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  statusActiveBadge: {
    backgroundColor: '#ECFDF5',
  },
  statusInactiveBadge: {
    backgroundColor: '#F1F5F9',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusActiveText: {
    color: '#047857',
  },
  statusInactiveText: {
    color: '#64748B',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    marginBottom: 10,
  },
  addressText: {
    fontSize: 13,
    color: '#64748B',
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginBottom: 10,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  bottlesPositivePill: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  bottlesPositiveLabel: {
    color: '#1D4ED8',
  },
  bottlesPositiveValue: {
    color: '#1D4ED8',
  },
  duePill: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  dueLabel: {
    color: '#B91C1C',
  },
  dueValue: {
    color: '#B91C1C',
  },
  actionTray: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
  },
  callButton: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BAE6FD',
  },
  callButtonText: {
    color: '#0284C7',
    fontWeight: '600',
    fontSize: 13,
  },
  whatsAppButton: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  whatsAppButtonText: {
    color: '#047857',
    fontWeight: '600',
    fontSize: 13,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748B',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  emptyAddButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
