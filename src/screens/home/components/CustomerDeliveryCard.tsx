import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Customer } from '@/db/schema';
import { LoadingIndicator } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import {
  DEFAULT_MAX_INT_LENGTH,
  parseIntegerInput,
  sanitizeIntegerInput,
} from '@/utils/numberInput';

export interface CustomerDeliveryCardProps {
  item: Customer;
  savedToday?: { deliveredToday: number; returnedToday: number };
  staged?: { full: number; empty: number; isCash: boolean };
  isSaving?: boolean;
  onStepStaged: (
    customerId: number,
    type: 'full' | 'empty',
    delta: 1 | -1
  ) => void;
  onSetStaged: (
    customerId: number,
    type: 'full' | 'empty',
    value: number
  ) => number;
  onTogglePaymentMode: (customerId: number, isCash: boolean) => void;
  onDiscardStaged: (customerId: number) => void;
  onSaveDelivery: (customerId: number) => void;
}

export function CustomerDeliveryCard({
  item,
  savedToday = { deliveredToday: 0, returnedToday: 0 },
  staged,
  isSaving = false,
  onStepStaged,
  onSetStaged,
  onTogglePaymentMode,
  onDiscardStaged,
  onSaveDelivery,
}: CustomerDeliveryCardProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const [draftFull, setDraftFull] = useState<string | null>(null);
  const [draftEmpty, setDraftEmpty] = useState<string | null>(null);

  const hasDeliveredToday =
    savedToday.deliveredToday > 0 || savedToday.returnedToday > 0;

  // Show current edited count if actively editing, otherwise show saved cumulative count
  const displayedFull =
    staged !== undefined ? staged.full : savedToday.deliveredToday;
  const displayedEmpty =
    staged !== undefined ? staged.empty : savedToday.returnedToday;
  const isCash = staged !== undefined ? staged.isCash : true;

  const deltaFull = displayedFull - savedToday.deliveredToday;
  const deltaEmpty = displayedEmpty - savedToday.returnedToday;
  const isExpanded = deltaFull !== 0 || deltaEmpty !== 0;

  const totalAmount = Math.max(0, deltaFull * item.jar_price);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: m3Colors.surfaceContainerLowest,
          borderColor: isExpanded
            ? m3Colors.primary
            : m3Colors.outlineVariant,
        },
        isExpanded && styles.cardActiveStaged,
      ]}
    >
      {/* Clickable Upper Part -> Navigates to Customer Profile */}
      <TouchableOpacity
        style={styles.cardClickableHeader}
        activeOpacity={0.7}
        onPress={() => router.push(`/customer/${item.id}` as any)}
      >
        {/* Card Header: Name and Status */}
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text
              style={[styles.customerName, { color: m3Colors.onSurface }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            {item.phone ? (
              <Text
                style={[
                  styles.customerPhone,
                  { color: m3Colors.onSurfaceVariant },
                ]}
                numberOfLines={1}
              >
                {item.phone}
              </Text>
            ) : null}
          </View>

          <View style={styles.statusBadgeGroup}>
            {hasDeliveredToday && (
              <View
                style={[
                  styles.todayServedBadge,
                  {
                    backgroundColor: m3Colors.primaryContainer,
                    borderColor: m3Colors.outlineVariant,
                  },
                ]}
              >
                <SymbolView
                  name={{
                    ios: 'checkmark.circle.fill',
                    android: 'check_circle',
                    web: 'check_circle',
                  }}
                  size={12}
                  tintColor={m3Colors.onPrimaryContainer}
                />
                <Text
                  style={[
                    styles.todayServedText,
                    { color: m3Colors.onPrimaryContainer },
                  ]}
                >
                  {t('delivery.todaySummaryBadge', {
                    delivered: savedToday.deliveredToday,
                    returned: savedToday.returnedToday,
                  })}
                </Text>
              </View>
            )}

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: m3Colors.tertiaryContainer },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: m3Colors.onTertiaryContainer },
                ]}
              >
                {t('common.active').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Short Address */}
        {item.address ? (
          <View style={styles.addressRow}>
            <SymbolView
              name={{
                ios: 'mappin.and.ellipse',
                android: 'location_on',
                web: 'location_on',
              }}
              size={14}
              tintColor={m3Colors.onSurfaceVariant}
            />
            <Text
              style={[
                styles.addressText,
                { color: m3Colors.onSurfaceVariant },
              ]}
              numberOfLines={1}
            >
              {item.address}
            </Text>
          </View>
        ) : null}
      </TouchableOpacity>

      {/* Pricing & Balance Metrics */}
      <View
        style={[
          styles.metricsRow,
          { borderTopColor: m3Colors.outlineVariant },
        ]}
      >
        {/* Jar Refill Price */}
        <View
          style={[
            styles.metricPill,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          <Text
            style={[styles.metricLabel, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('delivery.refill')}
          </Text>
          <Text style={[styles.metricValue, { color: m3Colors.onSurface }]}>
            ₹{item.jar_price}
          </Text>
        </View>

        {/* Bottles Held */}
        <View
          style={[
            styles.metricPill,
            item.bottle_balance > 0
              ? {
                  backgroundColor: m3Colors.primaryContainer,
                  borderColor: m3Colors.primary,
                }
              : {
                  backgroundColor: m3Colors.surfaceContainerLow,
                  borderColor: m3Colors.outlineVariant,
                },
          ]}
        >
          <Text
            style={[
              styles.metricLabel,
              {
                color:
                  item.bottle_balance > 0
                    ? m3Colors.onPrimaryContainer
                    : m3Colors.onSurfaceVariant,
              },
            ]}
          >
            {t('customer.bottleBalance')}
          </Text>
          <Text
            style={[
              styles.metricValue,
              {
                color:
                  item.bottle_balance > 0
                    ? m3Colors.onPrimaryContainer
                    : m3Colors.onSurface,
              },
            ]}
          >
            {item.bottle_balance}
          </Text>
        </View>

        {/* Due Balance if > 0 */}
        {item.outstanding_balance > 0 ? (
          <View
            style={[
              styles.metricPill,
              {
                backgroundColor: m3Colors.errorContainer,
                borderColor: m3Colors.error,
              },
            ]}
          >
            <Text
              style={[
                styles.metricLabel,
                { color: m3Colors.onErrorContainer },
              ]}
            >
              {t('customer.outstandingDue')}
            </Text>
            <Text
              style={[
                styles.metricValue,
                { color: m3Colors.onErrorContainer },
              ]}
            >
              ₹{item.outstanding_balance}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Action Tray: 2 Input Steppers with Indicators */}
      <View style={styles.counterActionTray}>
        {/* 1. Full Jar Stepper (Fill indicator) */}
        <View
          style={[
            styles.counterBox,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          {/* Fill Indicator Header */}
          <View style={styles.indicatorHeader}>
            <SymbolView
              name={{
                ios: 'drop.fill',
                android: 'water_drop',
                web: 'water_drop',
              }}
              size={13}
              tintColor={m3Colors.primary}
            />
            <Text
              style={[styles.fullIndicatorLabel, { color: m3Colors.primary }]}
              numberOfLines={1}
            >
              {t('delivery.fullJars')}
            </Text>
            {displayedFull > 0 && (
              <View
                style={[
                  styles.activeDotFull,
                  { backgroundColor: m3Colors.primary },
                ]}
              />
            )}
          </View>

          {/* Stepper: | - count + | */}
          <View
            style={[
              styles.stepperRow,
              {
                backgroundColor: m3Colors.surfaceContainer,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.stepperButton,
                { backgroundColor: m3Colors.surfaceContainerHigh },
                displayedFull <= 0 && styles.stepperButtonDisabled,
              ]}
              disabled={displayedFull <= 0}
              activeOpacity={0.7}
              onPress={() => onStepStaged(item.id, 'full', -1)}
            >
              <SymbolView
                name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                size={15}
                tintColor={
                  displayedFull <= 0 ? m3Colors.outline : m3Colors.primary
                }
              />
            </TouchableOpacity>

            <TextInput
              style={[
                styles.countInput,
                {
                  color:
                    displayedFull > 0
                      ? m3Colors.primary
                      : m3Colors.onSurfaceVariant,
                  fontWeight: displayedFull > 0 ? '800' : '700',
                },
              ]}
              value={draftFull !== null ? draftFull : String(displayedFull)}
              onFocus={() => setDraftFull(String(displayedFull))}
              onChangeText={(text) => {
                const sanitized = sanitizeIntegerInput(
                  text,
                  DEFAULT_MAX_INT_LENGTH
                );
                if (sanitized === '') {
                  setDraftFull('');
                  return;
                }
                const parsed = parseIntegerInput(sanitized, 0);
                const accepted = onSetStaged(item.id, 'full', parsed);
                setDraftFull(String(accepted));
              }}
              onBlur={() => setDraftFull(null)}
              keyboardType="number-pad"
              selectTextOnFocus
              textAlign="center"
              maxLength={DEFAULT_MAX_INT_LENGTH}
            />

            <TouchableOpacity
              style={[
                styles.stepperButton,
                { backgroundColor: m3Colors.primary },
              ]}
              activeOpacity={0.7}
              onPress={() => onStepStaged(item.id, 'full', 1)}
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={15}
                tintColor={m3Colors.onPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Empty Jar Stepper (Empty indicator) */}
        <View
          style={[
            styles.counterBox,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
        >
          {/* Empty Indicator Header */}
          <View style={styles.indicatorHeader}>
            <SymbolView
              name={{
                ios: 'arrow.down.circle.fill',
                android: 'download',
                web: 'download',
              }}
              size={13}
              tintColor="#D97706"
            />
            <Text
              style={[styles.emptyIndicatorLabel, { color: '#D97706' }]}
              numberOfLines={1}
            >
              {t('delivery.emptyJars')}
            </Text>
            {displayedEmpty > 0 && <View style={styles.activeDotEmpty} />}
          </View>

          {/* Stepper: | - count + | */}
          <View
            style={[
              styles.stepperRow,
              {
                backgroundColor: m3Colors.surfaceContainer,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.stepperButton,
                { backgroundColor: m3Colors.surfaceContainerHigh },
                displayedEmpty <= 0 && styles.stepperButtonDisabled,
              ]}
              disabled={displayedEmpty <= 0}
              activeOpacity={0.7}
              onPress={() => onStepStaged(item.id, 'empty', -1)}
            >
              <SymbolView
                name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                size={15}
                tintColor={displayedEmpty <= 0 ? m3Colors.outline : '#D97706'}
              />
            </TouchableOpacity>

            <TextInput
              style={[
                styles.countInput,
                {
                  color:
                    displayedEmpty > 0
                      ? '#D97706'
                      : m3Colors.onSurfaceVariant,
                  fontWeight: displayedEmpty > 0 ? '800' : '700',
                },
              ]}
              value={draftEmpty !== null ? draftEmpty : String(displayedEmpty)}
              onFocus={() => setDraftEmpty(String(displayedEmpty))}
              onChangeText={(text) => {
                const sanitized = sanitizeIntegerInput(
                  text,
                  DEFAULT_MAX_INT_LENGTH
                );
                if (sanitized === '') {
                  setDraftEmpty('');
                  return;
                }
                const parsed = parseIntegerInput(sanitized, 0);
                const accepted = onSetStaged(item.id, 'empty', parsed);
                setDraftEmpty(String(accepted));
              }}
              onBlur={() => setDraftEmpty(null)}
              keyboardType="number-pad"
              selectTextOnFocus
              textAlign="center"
              maxLength={DEFAULT_MAX_INT_LENGTH}
            />

            <TouchableOpacity
              style={[styles.stepperButton, { backgroundColor: '#D97706' }]}
              activeOpacity={0.7}
              onPress={() => onStepStaged(item.id, 'empty', 1)}
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={15}
                tintColor="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* EXPANDED BOTTOM SECTION: SAVE BUTTON & DELIVERY SUMMARY */}
      {isExpanded && (
        <View
          style={[
            styles.expandedSaveTray,
            {
              backgroundColor: m3Colors.surfaceContainerLow,
              borderTopColor: m3Colors.outlineVariant,
            },
          ]}
        >
          {/* Entry Summary Line */}
          <View style={styles.expandedSummaryRow}>
            <Text
              style={[
                styles.expandedSummaryTitle,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {deltaFull < 0 || deltaEmpty < 0
                ? `${t('common.edit')}:`
                : `${t('delivery.logDelivery')}:`}
            </Text>
            <View style={styles.expandedSummaryChips}>
              {deltaFull > 0 && (
                <View
                  style={[
                    styles.expandedChipFull,
                    { backgroundColor: m3Colors.primaryContainer },
                  ]}
                >
                  <Text
                    style={[
                      styles.expandedChipFullText,
                      { color: m3Colors.onPrimaryContainer },
                    ]}
                  >
                    +{deltaFull} {t('delivery.fullJars')} (₹{totalAmount})
                  </Text>
                </View>
              )}
              {deltaFull < 0 && (
                <View
                  style={[
                    styles.expandedChipEmpty,
                    { backgroundColor: m3Colors.surfaceContainerHigh },
                  ]}
                >
                  <Text
                    style={[
                      styles.expandedChipEmptyText,
                      { color: m3Colors.onSurface },
                    ]}
                  >
                    {deltaFull} {t('delivery.fullJars')}
                  </Text>
                </View>
              )}
              {deltaEmpty > 0 && (
                <View
                  style={[
                    styles.expandedChipEmpty,
                    { backgroundColor: '#FEF3C7' },
                  ]}
                >
                  <Text
                    style={[
                      styles.expandedChipEmptyText,
                      { color: '#B45309' },
                    ]}
                  >
                    +{deltaEmpty} {t('delivery.emptyJars')}
                  </Text>
                </View>
              )}
              {deltaEmpty < 0 && (
                <View
                  style={[
                    styles.expandedChipEmpty,
                    { backgroundColor: m3Colors.surfaceContainerHigh },
                  ]}
                >
                  <Text
                    style={[
                      styles.expandedChipEmptyText,
                      { color: m3Colors.onSurface },
                    ]}
                  >
                    {deltaEmpty} {t('delivery.emptyJars')}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Quick Payment Mode Selector (if deltaFull > 0 and totalAmount > 0) */}
          {deltaFull > 0 && totalAmount > 0 && (
            <View style={styles.paymentSelectorRow}>
              <Text
                style={[
                  styles.paymentSelectorLabel,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('home.payment')}:
              </Text>
              <TouchableOpacity
                style={[
                  styles.paymentChip,
                  {
                    backgroundColor: isCash
                      ? m3Colors.tertiaryContainer
                      : m3Colors.surfaceContainer,
                    borderColor: isCash
                      ? m3Colors.tertiary
                      : m3Colors.outlineVariant,
                  },
                ]}
                onPress={() => onTogglePaymentMode(item.id, true)}
              >
                <Text
                  style={[
                    styles.paymentChipText,
                    {
                      color: isCash
                        ? m3Colors.onTertiaryContainer
                        : m3Colors.onSurfaceVariant,
                      fontWeight: isCash ? '700' : '600',
                    },
                  ]}
                >
                  {t('delivery.cash')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.paymentChip,
                  {
                    backgroundColor: !isCash
                      ? m3Colors.errorContainer
                      : m3Colors.surfaceContainer,
                    borderColor: !isCash
                      ? m3Colors.error
                      : m3Colors.outlineVariant,
                  },
                ]}
                onPress={() => onTogglePaymentMode(item.id, false)}
              >
                <Text
                  style={[
                    styles.paymentChipText,
                    {
                      color: !isCash
                        ? m3Colors.onErrorContainer
                        : m3Colors.onSurfaceVariant,
                      fontWeight: !isCash ? '700' : '600',
                    },
                  ]}
                >
                  {t('delivery.credit')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Action Buttons: Cancel & Save */}
          <View style={styles.expandedActionsRow}>
            <TouchableOpacity
              style={[
                styles.cancelStagedBtn,
                {
                  backgroundColor: m3Colors.surfaceContainerHigh,
                  borderColor: m3Colors.outlineVariant,
                },
              ]}
              onPress={() => onDiscardStaged(item.id)}
              disabled={isSaving}
            >
              <Text
                style={[
                  styles.cancelStagedBtnText,
                  { color: m3Colors.onSurfaceVariant },
                ]}
              >
                {t('common.cancel')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveStagedBtn,
                { backgroundColor: m3Colors.primary },
              ]}
              onPress={() => onSaveDelivery(item.id)}
              disabled={isSaving}
            >
              {isSaving ? (
                <LoadingIndicator size={16} color={m3Colors.onPrimary} />
              ) : (
                <>
                  <SymbolView
                    name={{
                      ios: 'checkmark.circle.fill',
                      android: 'check_circle',
                      web: 'check_circle',
                    }}
                    size={16}
                    tintColor={m3Colors.onPrimary}
                  />
                  <Text
                    style={[
                      styles.saveStagedBtnText,
                      { color: m3Colors.onPrimary },
                    ]}
                  >
                    {deltaFull > 0 && totalAmount > 0
                      ? `${t('common.save')} • ₹${totalAmount}`
                      : t('common.save')}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  cardActiveStaged: {
    borderWidth: 1.5,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardClickableHeader: {
    padding: 14,
    paddingBottom: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  customerPhone: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  statusBadgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todayServedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  todayServedText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  addressText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 11,
    fontWeight: '700',
  },
  counterActionTray: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  counterBox: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
  },
  indicatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  fullIndicatorLabel: {
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  emptyIndicatorLabel: {
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  activeDotFull: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDotEmpty: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D97706',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  stepperButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  countInput: {
    flex: 1,
    height: 36,
    fontSize: 16,
    paddingVertical: 0,
    paddingHorizontal: 2,
  },
  expandedSaveTray: {
    borderTopWidth: 1,
    padding: 12,
  },
  expandedSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 6,
  },
  expandedSummaryTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  expandedSummaryChips: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  expandedChipFull: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  expandedChipFullText: {
    fontSize: 11,
    fontWeight: '700',
  },
  expandedChipEmpty: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  expandedChipEmptyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paymentSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  paymentSelectorLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  paymentChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  paymentChipText: {
    fontSize: 11,
  },
  expandedActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelStagedBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelStagedBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  saveStagedBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
  },
  saveStagedBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
});

export default CustomerDeliveryCard;
