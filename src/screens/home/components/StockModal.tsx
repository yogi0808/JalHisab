import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { BottomSheet } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';
import {
  DEFAULT_MAX_INT_LENGTH,
  DEFAULT_MAX_INT_VALUE,
  parseIntegerInput,
  sanitizeIntegerInput,
} from '@/utils/numberInput';

export interface StockModalProps {
  visible: boolean;
  onDismiss: () => void;
  initialStock: number | null;
  onSaveStock: (stock: number) => Promise<void> | void;
}

export function StockModal({
  visible,
  onDismiss,
  initialStock,
  onSaveStock,
}: StockModalProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const [stockInput, setStockInput] = useState('50');

  useEffect(() => {
    if (visible) {
      if (initialStock !== null) {
        setStockInput(initialStock.toString());
      } else {
        setStockInput('50');
      }
    }
  }, [visible, initialStock]);

  const handleConfirm = () => {
    const validStock = parseIntegerInput(stockInput, 0);
    onSaveStock(validStock);
  };

  const isDayActivated = initialStock !== null;

  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      snapPoints={['half', 'full']}
      style={styles.modalContent}
    >
      <View style={styles.modalHeaderRow}>
        <View
          style={[
            styles.modalHeaderIconCircle,
            { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
        >
          <SymbolView
            name={{
              ios: 'shippingbox.fill',
              android: 'inventory_2',
              web: 'inventory_2',
            }}
            size={20}
            tintColor={m3Colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.modalTitle, { color: m3Colors.onSurface }]}>
            {t('stockModal.title')}
          </Text>
          <Text
            style={[
              styles.modalSubtitle,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {t('stockModal.subtitle')}
          </Text>
        </View>
      </View>

      {/* Stepper / Numeric Input Section */}
      <View
        style={[
          styles.modalInputSection,
          { backgroundColor: m3Colors.surfaceContainer },
        ]}
      >
        <Text
          style={[
            styles.modalInputLabel,
            { color: m3Colors.onSurfaceVariant },
          ]}
        >
          {t('stockModal.numberLabel')}
        </Text>
        <View style={styles.modalStepperContainer}>
          <TouchableOpacity
            style={[
              styles.modalStepBtn,
              {
                backgroundColor: m3Colors.surfaceContainerHigh,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
            onPress={() => {
              const current = parseIntegerInput(stockInput, 0);
              setStockInput(Math.max(0, current - 5).toString());
            }}
          >
            <Text
              style={[styles.modalStepBtnText, { color: m3Colors.primary }]}
            >
              -5
            </Text>
          </TouchableOpacity>

          <TextInput
            style={[
              styles.modalStockInput,
              {
                backgroundColor: m3Colors.surfaceContainerLowest,
                borderColor: m3Colors.primary,
                color: m3Colors.onSurface,
              },
            ]}
            value={stockInput}
            onChangeText={(text) => setStockInput(sanitizeIntegerInput(text))}
            keyboardType="number-pad"
            placeholder={t('stockModal.inputPlaceholder') || '0'}
            placeholderTextColor={m3Colors.onSurfaceVariant}
            textAlign="center"
            maxLength={DEFAULT_MAX_INT_LENGTH}
          />

          <TouchableOpacity
            style={[
              styles.modalStepBtn,
              {
                backgroundColor: m3Colors.surfaceContainerHigh,
                borderColor: m3Colors.outlineVariant,
              },
            ]}
            onPress={() => {
              const current = parseIntegerInput(stockInput, 0);
              setStockInput(
                Math.min(DEFAULT_MAX_INT_VALUE, current + 5).toString()
              );
            }}
          >
            <Text
              style={[styles.modalStepBtnText, { color: m3Colors.primary }]}
            >
              +5
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Presets */}
        <View style={styles.presetRow}>
          {[20, 30, 50, 80, 100].map((preset) => {
            const isSelected = stockInput === preset.toString();
            return (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: isSelected
                      ? m3Colors.primary
                      : m3Colors.surfaceContainerHigh,
                    borderColor: isSelected
                      ? m3Colors.primary
                      : m3Colors.outlineVariant,
                  },
                ]}
                onPress={() => setStockInput(preset.toString())}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    {
                      color: isSelected
                        ? m3Colors.onPrimary
                        : m3Colors.onSurfaceVariant,
                      fontWeight: isSelected ? '700' : '600',
                    },
                  ]}
                >
                  {preset}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Modal Actions */}
      <View style={styles.modalActions}>
        <TouchableOpacity
          style={[
            styles.modalCancelBtn,
            { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
          onPress={onDismiss}
        >
          <Text
            style={[
              styles.modalCancelBtnText,
              { color: m3Colors.onSurfaceVariant },
            ]}
          >
            {t('stockModal.cancel')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modalConfirmBtn,
            { backgroundColor: m3Colors.primary },
          ]}
          onPress={handleConfirm}
        >
          <SymbolView
            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
            size={16}
            tintColor={m3Colors.onPrimary}
          />
          <Text
            style={[
              styles.modalConfirmBtnText,
              { color: m3Colors.onPrimary },
            ]}
          >
            {isDayActivated ? t('stockModal.updateStock') : t('home.startDay')}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  modalHeaderIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  modalInputSection: {
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  modalInputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalStepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  modalStepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalStepBtnText: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalStockInput: {
    width: 100,
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    fontSize: 26,
    fontWeight: '800',
    paddingVertical: 0,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 13,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalConfirmBtnText: {
    fontSize: 15,
    fontWeight: '800',
  },
});

export default StockModal;
