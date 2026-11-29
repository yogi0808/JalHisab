import React, { useState, useMemo, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { Customer } from '@/db/schema';
import { BottomSheet, SearchBar } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';

export interface CustomerFilterSheetProps {
  visible: boolean;
  customers: Customer[];
  selectedCustomerId: number | null;
  onDismiss: () => void;
  onSelectCustomer: (customer: Customer | null) => void;
}

export function CustomerFilterSheet({
  visible,
  customers,
  selectedCustomerId,
  onDismiss,
  onSelectCustomer,
}: CustomerFilterSheetProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const { height: windowHeight } = useWindowDimensions();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (visible) {
      setSearchQuery('');
    }
  }, [visible]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [customers, searchQuery]);

  const handleSelect = (customer: Customer | null) => {
    onSelectCustomer(customer);
    onDismiss();
  };

  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      snapPoints={['full']}
      style={[
        styles.sheetContent,
        { height: Math.round(windowHeight * 0.85) },
      ]}
    >
      <View style={styles.headerRow}>
        <View
          style={[
            styles.headerIconCircle,
            { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
        >
          <SymbolView
            name={{ ios: 'person.2.fill', android: 'group', web: 'group' }}
            size={20}
            tintColor={m3Colors.primary}
          />
        </View>
        <Text style={[styles.title, { color: m3Colors.onSurface }]}>
          {t('history.selectCustomer')}
        </Text>
      </View>

      <SearchBar
        value={searchQuery}
        placeholder={t('customer.searchPlaceholder')}
        onChangeText={setSearchQuery}
        style={styles.searchBar}
      />

      {/* All Customers Option */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => handleSelect(null)}
        style={[
          styles.row,
          {
            backgroundColor:
              selectedCustomerId === null
                ? m3Colors.primaryContainer
                : m3Colors.surfaceContainerLowest,
            borderColor:
              selectedCustomerId === null
                ? m3Colors.primary
                : m3Colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.rowTextContainer}>
          <Text
            style={[
              styles.rowTitle,
              {
                color:
                  selectedCustomerId === null
                    ? m3Colors.onPrimaryContainer
                    : m3Colors.onSurface,
              },
            ]}
          >
            {t('history.allCustomers')}
          </Text>
        </View>
        {selectedCustomerId === null && (
          <SymbolView
            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
            size={18}
            tintColor={m3Colors.onPrimaryContainer}
          />
        )}
      </TouchableOpacity>

      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        renderItem={({ item }) => {
          const isSelected = selectedCustomerId === item.id;
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => handleSelect(item)}
              style={[
                styles.row,
                {
                  backgroundColor: isSelected
                    ? m3Colors.primaryContainer
                    : m3Colors.surfaceContainerLowest,
                  borderColor: isSelected
                    ? m3Colors.primary
                    : m3Colors.outlineVariant,
                },
              ]}
            >
              <View style={styles.rowTextContainer}>
                <Text
                  style={[
                    styles.rowTitle,
                    {
                      color: isSelected
                        ? m3Colors.onPrimaryContainer
                        : m3Colors.onSurface,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                {(item.phone || item.address) ? (
                  <Text
                    style={[
                      styles.rowSubtitle,
                      {
                        color: isSelected
                          ? m3Colors.onPrimaryContainer
                          : m3Colors.onSurfaceVariant,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {[item.phone, item.address].filter(Boolean).join(' • ')}
                  </Text>
                ) : null}
              </View>
              {isSelected && (
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={18}
                  tintColor={m3Colors.onPrimaryContainer}
                />
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text
            style={[styles.emptyText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('customer.noSearchResults')}
          </Text>
        }
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  headerIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  searchBar: {
    marginBottom: 12,
  },
  list: {
    flex: 1,
    marginTop: 8,
  },
  listContent: {
    gap: 8,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 13,
    paddingVertical: 24,
  },
});

export default CustomerFilterSheet;
