import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { DashboardStats } from '@/db/schema';
import { SearchBar } from '@/components/ui';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';

export interface DashboardHeaderProps {
  stats: DashboardStats;
  todayFormatted: string;
  customerCount: number;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  onOpenStockModal: () => void;
}

export function DashboardHeader({
  stats,
  todayFormatted,
  customerCount,
  searchQuery,
  onChangeSearchQuery,
  onOpenStockModal,
}: DashboardHeaderProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const isDayActivated = stats.openingStockToday !== null;

  const deliveryProgress = useMemo(() => {
    if (!stats.openingStockToday || stats.openingStockToday <= 0) return 0;
    return Math.min(
      100,
      Math.round((stats.deliveredJarsToday / stats.openingStockToday) * 100)
    );
  }, [stats.openingStockToday, stats.deliveredJarsToday]);

  return (
    <View style={styles.headerSection}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.appTitleContainer}>
          <Text style={[styles.appTitle, { color: m3Colors.onBackground }]}>
            {t('common.appName')}
          </Text>
          <View style={styles.dateRow}>
            <SymbolView
              name={{
                ios: 'sun.max.fill',
                android: 'wb_sunny',
                web: 'wb_sunny',
              }}
              size={14}
              tintColor="#F59E0B"
            />
            <Text
              style={[
                styles.dateSubtitle,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {todayFormatted}
            </Text>
          </View>
        </View>

        <View style={styles.topBarActions}>
          {/* Direct Language Selector trigger chip & modal */}
          <LanguageSelector />

          {/* History Shortcut */}
          <TouchableOpacity
            style={[
              styles.historyShortcut,
              {
                backgroundColor: m3Colors.surfaceContainerHigh,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)/history')}
            accessibilityRole="button"
            accessibilityLabel={t('home.historyShortcut')}
          >
            <SymbolView
              name={{
                ios: 'clock.arrow.circlepath',
                android: 'history',
                web: 'history',
              }}
              size={15}
              tintColor={m3Colors.primary}
            />
            <Text
              style={[
                styles.historyShortcutText,
                { color: m3Colors.primary },
              ]}
            >
              {t('home.historyShortcut')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ORGANIZED DAILY SUMMARY */}
      <View
        style={[
          styles.mainSummaryCard,
          {
            backgroundColor: m3Colors.surfaceContainerLow,
            borderColor: m3Colors.outlineVariant,
          },
        ]}
      >
        {/* Card Title & Shift Status */}
        <View style={styles.summaryCardHeader}>
          <View style={styles.shiftStatusRow}>
            <View
              style={[
                styles.statusIndicatorDot,
                isDayActivated
                  ? { backgroundColor: m3Colors.tertiary }
                  : { backgroundColor: '#F59E0B' },
              ]}
            />
            <Text
              style={[styles.summaryCardTitle, { color: m3Colors.onSurface }]}
              numberOfLines={1}
            >
              {isDayActivated
                ? t('home.todayShift')
                : t('home.shiftNotStarted')}
            </Text>
          </View>

          {/* Edit Stock Button */}
          <TouchableOpacity
            style={[
              styles.editStockBadge,
              {
                backgroundColor: m3Colors.surfaceContainerHigh,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
            activeOpacity={0.7}
            onPress={onOpenStockModal}
            accessibilityRole="button"
            accessibilityLabel={
              isDayActivated
                ? t('home.editStock')
                : t('home.setStock')
            }
          >
            <SymbolView
              name={{
                ios: isDayActivated ? 'pencil' : 'plus.circle.fill',
                android: isDayActivated ? 'edit' : 'add_circle',
                web: isDayActivated ? 'edit' : 'add_circle',
              }}
              size={13}
              tintColor={m3Colors.primary}
            />
            <Text style={[styles.editStockText, { color: m3Colors.primary }]}>
              {isDayActivated
                ? t('home.stockCount', { count: stats.openingStockToday ?? 0 })
                : t('home.setStock')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* If Day is NOT yet activated, show Activation Callout */}
        {!isDayActivated ? (
          <TouchableOpacity
            style={[
              styles.activateShiftBox,
              {
                backgroundColor: m3Colors.surfaceContainer,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
            activeOpacity={0.85}
            onPress={onOpenStockModal}
          >
            <View
              style={[
                styles.activateIconCircle,
                { backgroundColor: m3Colors.surfaceContainerHigh },
              ]}
            >
              <SymbolView
                name={{
                  ios: 'shippingbox.fill',
                  android: 'inventory_2',
                  web: 'inventory_2',
                }}
                size={24}
                tintColor={m3Colors.primary}
              />
            </View>
            <View style={styles.activateTextContainer}>
              <Text
                style={[styles.activateTitle, { color: m3Colors.onSurface }]}
              >
                {t('home.enterTruckStock')}
              </Text>
              <Text
                style={[
                  styles.activateSubtitle,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('home.truckStockSubtitle')}
              </Text>
            </View>
            <View
              style={[
                styles.activateBtnPill,
                { backgroundColor: m3Colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.activateBtnPillText,
                  { color: m3Colors.onPrimary },
                ]}
              >
                {t('home.startDay')}
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <>
            {/* PILLAR 1: TRUCK INVENTORY FLOW */}
            <View
              style={[
                styles.inventorySection,
                { borderBottomColor: m3Colors.outlineVariant },
              ]}
            >
              <Text
                style={[
                  styles.sectionMiniLabel,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('home.truckInventory')}
              </Text>

              <View style={styles.inventoryGrid}>
                {/* 1. Loaded Stock */}
                <View
                  style={[
                    styles.invBox,
                    {
                      backgroundColor: m3Colors.surfaceContainer,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.invLabel,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.loadedStock')}
                  </Text>
                  <Text
                    style={[styles.invValue, { color: m3Colors.onSurface }]}
                  >
                    {stats.openingStockToday}
                  </Text>
                  <Text
                    style={[
                      styles.invSubtext,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.startingJars')}
                  </Text>
                </View>

                {/* 2. Delivered */}
                <View
                  style={[
                    styles.invBox,
                    {
                      backgroundColor: m3Colors.primaryContainer,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.invLabel,
                      { color: m3Colors.onPrimaryContainer },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.delivered')}
                  </Text>
                  <Text
                    style={[
                      styles.invValue,
                      { color: m3Colors.onPrimaryContainer },
                    ]}
                  >
                    {stats.deliveredJarsToday}
                  </Text>
                  <Text
                    style={[
                      styles.invSubtext,
                      { color: m3Colors.onPrimaryContainer, opacity: 0.8 },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.givenToCustomers')}
                  </Text>
                </View>

                {/* 3. Remaining in Truck */}
                <View
                  style={[
                    styles.invBox,
                    stats.remainingStockToday === 0
                      ? {
                          backgroundColor: m3Colors.errorContainer,
                          borderColor: m3Colors.error,
                        }
                      : {
                          backgroundColor: m3Colors.surfaceContainerHigh,
                          borderColor: m3Colors.outlineVariant,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.invLabel,
                      {
                        color:
                          stats.remainingStockToday === 0
                            ? m3Colors.onErrorContainer
                            : m3Colors.tertiary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.inTruckLeft')}
                  </Text>
                  <Text
                    style={[
                      styles.invValue,
                      {
                        color:
                          stats.remainingStockToday === 0
                            ? m3Colors.onErrorContainer
                            : m3Colors.tertiary,
                      },
                    ]}
                  >
                    {stats.remainingStockToday}
                  </Text>
                  <Text
                    style={[
                      styles.invSubtext,
                      {
                        color:
                          stats.remainingStockToday === 0
                            ? m3Colors.onErrorContainer
                            : m3Colors.onSurfaceVariant,
                        opacity: 0.8,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.fullJarsLeft')}
                  </Text>
                </View>
              </View>

              {/* Visual Progress Bar */}
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBarBackground,
                    { backgroundColor: m3Colors.surfaceContainerHighest },
                  ]}
                >
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${deliveryProgress}%`,
                        backgroundColor: m3Colors.primary,
                      },
                    ]}
                  />
                </View>
                <View style={styles.progressDetailsRow}>
                  <Text
                    style={[
                      styles.progressText,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('home.deliveryProgress', {
                      progress: deliveryProgress,
                      delivered: stats.deliveredJarsToday,
                      total: stats.openingStockToday ?? 0,
                    })}
                  </Text>
                  <Text
                    style={[
                      styles.progressRemainingText,
                      { color: m3Colors.tertiary },
                    ]}
                  >
                    {t('home.jarsAvailable', {
                      count: stats.remainingStockToday ?? 0,
                    })}
                  </Text>
                </View>
              </View>
            </View>

            {/* PILLAR 2: COLLECTIONS & REVENUE */}
            <View style={styles.collectionsSection}>
              <Text
                style={[
                  styles.sectionMiniLabel,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('home.collectionsRevenue')}
              </Text>

              <View style={styles.collectionsGrid}>
                {/* Empty Jars Collected */}
                <View
                  style={[
                    styles.collCard,
                    {
                      backgroundColor: m3Colors.surfaceContainer,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View style={styles.collHeader}>
                    <View
                      style={[
                        styles.collIconCircle,
                        { backgroundColor: m3Colors.surfaceContainerHigh },
                      ]}
                    >
                      <SymbolView
                        name={{
                          ios: 'arrow.down.circle.fill',
                          android: 'download',
                          web: 'download',
                        }}
                        size={15}
                        tintColor="#D97706"
                      />
                    </View>
                    <Text
                      style={[
                        styles.collLabel,
                        { color: m3Colors.onSurfaceVariant },
                      ]}
                      numberOfLines={1}
                    >
                      {t('home.emptyJars')}
                    </Text>
                  </View>
                  <Text style={[styles.collValue, { color: '#D97706' }]}>
                    {stats.returnedJarsToday}
                  </Text>
                  <Text
                    style={[
                      styles.collSubtext,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.collectedOnTruck')}
                  </Text>
                </View>

                {/* Cash / Online Revenue Collected */}
                <View
                  style={[
                    styles.collCard,
                    {
                      backgroundColor: m3Colors.surfaceContainer,
                      borderColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View style={styles.collHeader}>
                    <View
                      style={[
                        styles.collIconCircle,
                        { backgroundColor: m3Colors.surfaceContainerHigh },
                      ]}
                    >
                      <SymbolView
                        name={{
                          ios: 'indianrupeesign.circle.fill',
                          android: 'currency_rupee',
                          web: 'currency_rupee',
                        }}
                        size={15}
                        tintColor={m3Colors.tertiary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.collLabel,
                        { color: m3Colors.onSurfaceVariant },
                      ]}
                      numberOfLines={1}
                    >
                      {t('home.payment')}
                    </Text>
                  </View>
                  <Text
                    style={[styles.collValue, { color: m3Colors.tertiary }]}
                  >
                    ₹{stats.collectedRevenueToday}
                  </Text>
                  <Text
                    style={[
                      styles.collSubtext,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                    numberOfLines={1}
                  >
                    {t('home.receivedToday')}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </View>

      {/* ACTIVE CUSTOMERS SECTION */}
      <View style={styles.sectionHeadingRow}>
        <View style={styles.sectionTitleWithBadge}>
          <Text style={[styles.sectionTitle, { color: m3Colors.onSurface }]}>
            {t('home.activeCustomers')}
          </Text>
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: m3Colors.secondaryContainer,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <Text
              style={[
                styles.countBadgeText,
                { color: m3Colors.onSecondaryContainer },
              ]}
            >
              {customerCount}
            </Text>
          </View>
        </View>
      </View>

      {/* Search Input using Native Material 3 SearchBar */}
      <SearchBar
        value={searchQuery}
        placeholder={t('home.searchCustomerPlaceholder')}
        onChangeText={onChangeSearchQuery}
        style={styles.searchBarWrapper}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  appTitleContainer: {
    minWidth: 120,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  dateSubtitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  historyShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  historyShortcutText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mainSummaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  summaryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  shiftStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 6,
  },
  statusIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  summaryCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  editStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  editStockText: {
    fontSize: 11,
    fontWeight: '700',
  },
  activateShiftBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  activateIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activateTextContainer: {
    flex: 1,
  },
  activateTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  activateSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  activateBtnPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  activateBtnPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionMiniLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  inventorySection: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  inventoryGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  invBox: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
  },
  invLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
    textAlign: 'center',
  },
  invValue: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  invSubtext: {
    fontSize: 9,
    marginTop: 2,
    textAlign: 'center',
  },
  progressContainer: {
    marginTop: 2,
  },
  progressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    flexWrap: 'wrap',
    gap: 4,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressRemainingText: {
    fontSize: 11,
    fontWeight: '700',
  },
  collectionsSection: {},
  collectionsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  collCard: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
  },
  collHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  collIconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  collValue: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  collSubtext: {
    fontSize: 9,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  sectionTitleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  searchBarWrapper: {
    marginBottom: 4,
  },
});

export default DashboardHeader;
