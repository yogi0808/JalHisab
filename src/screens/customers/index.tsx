import React, { useState, useCallback, useMemo } from 'react';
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
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { getCustomers } from '@/services';
import { Customer } from '@/db/schema';
import { SearchBar, LoadingIndicator } from '@/components/ui';
import { useM3Colors } from '@/theme';
import { useTranslation } from '@/i18n';
import CustomerListItem from './components/CustomerListItem';

type FilterType = 'all' | 'active' | 'inactive' | 'has_bottles' | 'has_due';

export function CustomersScreen() {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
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

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: m3Colors.background }]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: m3Colors.onSurface }]}>{t('customer.title')}</Text>
          <Text style={[styles.headerSubtitle, { color: m3Colors.onSurfaceVariant }]}>
            {filteredCustomers.length === 1
              ? t('customer.customerCountSingle')
              : t('customer.customersCount', { count: filteredCustomers.length })}
          </Text>
        </View>

        {/* Add Customer Button */}
        <TouchableOpacity
          style={[
            styles.addButton,
            {
              backgroundColor: m3Colors.primary,
              shadowColor: m3Colors.primary,
            },
          ]}
          activeOpacity={0.8}
          onPress={() => router.push('/customer/new')}
        >
          <SymbolView
            name={{ ios: 'plus', android: 'add', web: 'add' }}
            size={16}
            tintColor={m3Colors.onPrimary}
          />
          <Text style={[styles.addButtonText, { color: m3Colors.onPrimary }]}>{t('common.add')}</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        placeholder={t('customer.searchPlaceholder')}
        onChangeText={setSearchQuery}
        style={styles.searchBar}
      />

      {/* Filter Tabs */}
      <View style={styles.filterScrollView}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
        >
          {(
            [
              { key: 'all', label: t('customer.filterAll') },
              { key: 'active', label: t('customer.filterActive') },
              { key: 'inactive', label: t('customer.filterInactive') },
              { key: 'has_bottles', label: t('customer.filterHasBottles') },
              { key: 'has_due', label: t('customer.filterHasDue') },
            ] as { key: FilterType; label: string }[]
          ).map((tab) => {
            const isSelected = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? m3Colors.primary : m3Colors.surfaceContainer,
                    borderColor: isSelected ? m3Colors.primary : m3Colors.outlineVariant,
                  },
                ]}
                onPress={() => setActiveFilter(tab.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: isSelected ? m3Colors.onPrimary : m3Colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Customer List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <LoadingIndicator color={m3Colors.primary} size={36} />
          <Text style={[styles.loadingText, { color: m3Colors.onSurfaceVariant }]}>
            {t('common.loading')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredCustomers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <CustomerListItem customer={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={m3Colors.primary}
              colors={[m3Colors.primary]}
            />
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
                  name={{ ios: 'person.slash.fill', android: 'person_off', web: 'person_off' }}
                  size={36}
                  tintColor={m3Colors.onSurfaceVariant}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: m3Colors.onSurface }]}>
                {t('customer.noCustomers')}
              </Text>
              <Text style={[styles.emptyDescription, { color: m3Colors.onSurfaceVariant }]}>
                {searchQuery || activeFilter !== 'all'
                  ? t('customer.noSearchResults')
                  : t('customer.noCustomersDesc')}
              </Text>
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
                <Text style={[styles.emptyAddButtonText, { color: m3Colors.onPrimary }]}>
                  {t('customer.addCustomer')}
                </Text>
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
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    fontWeight: '700',
    fontSize: 14,
  },
  searchBar: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 10,
  },
  filterScrollView: {
    marginBottom: 12,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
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
    gap: 12,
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
  emptyDescription: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyAddButtonText: {
    fontWeight: '700',
    fontSize: 14,
  },
});

export default CustomersScreen;
