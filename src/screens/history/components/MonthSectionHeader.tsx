import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '@/i18n';
import { useM3Colors } from '@/theme';

export interface MonthSectionHeaderProps {
  monthLabel: string;
  deliveredJars: number;
  collectedAmount: number;
  dueAmount: number;
}

export function MonthSectionHeader({
  monthLabel,
  deliveredJars,
  collectedAmount,
  dueAmount,
}: MonthSectionHeaderProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: m3Colors.surfaceContainer },
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.monthText, { color: m3Colors.onSurface }]}>
          {monthLabel}
        </Text>
        <Text style={[styles.jarsText, { color: m3Colors.onSurfaceVariant }]}>
          {deliveredJars} {t('history.jarsLabel')}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.collectedText, { color: m3Colors.tertiary }]}>
          ₹{collectedAmount}
        </Text>
        {dueAmount > 0 && (
          <Text style={[styles.dueText, { color: m3Colors.error }]}>
            {t('history.dueLabel')}: ₹{dueAmount}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
    marginBottom: 2,
  },
  left: {
    flex: 1,
    marginRight: 8,
  },
  monthText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  jarsText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  collectedText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  dueText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});

export default MonthSectionHeader;
