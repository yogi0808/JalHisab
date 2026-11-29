import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PieChart, pieDataItem } from 'react-native-gifted-charts';
import { Card } from '@/components/ui';
import { useM3Colors } from '@/theme';
import { useTranslation } from '@/i18n';
import { PaymentMethodBreakdownItem } from '@/services/analytics';
import { formatCompactCurrency } from '../utils';

interface PaymentBreakdownCardProps {
  items: PaymentMethodBreakdownItem[];
}

export function PaymentBreakdownCard({ items }: PaymentBreakdownCardProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();

  const getMethodMeta = (method: PaymentMethodBreakdownItem['method']) => {
    switch (method) {
      case 'cash':
        return {
          label: t('delivery.cash'),
          color: m3Colors.tertiary,
        };
      case 'online':
        return {
          label: t('delivery.online'),
          color: m3Colors.primary,
        };
      case 'credit':
        return {
          label: t('delivery.credit'),
          color: m3Colors.error,
        };
    }
  };

  const hasAny = items.some((i) => i.count > 0);
  const totalBilled = useMemo(
    () => items.reduce((sum, i) => sum + i.billedAmount, 0),
    [items]
  );

  const pieData: pieDataItem[] = useMemo(() => {
    const nonZero = items.filter((i) => i.percentage > 0);
    if (nonZero.length === 0) return [];
    return nonZero.map((item) => {
      const meta = getMethodMeta(item.method);
      return {
        value: item.percentage,
        color: meta.color,
        text: `${Math.round(item.percentage)}%`,
      };
    });
  }, [items, m3Colors]);

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: m3Colors.onSurface }]}>
        {t('analytics.paymentBreakdown')}
      </Text>

      {!hasAny ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: m3Colors.surfaceContainerLow },
          ]}
        >
          <Text
            style={[styles.emptyText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('common.noData')}
          </Text>
        </View>
      ) : (
        <View style={styles.contentRow}>
          <View style={styles.chartCol}>
            <PieChart
              data={pieData}
              donut
              radius={62}
              innerRadius={40}
              innerCircleColor={m3Colors.surfaceContainerLowest}
              centerLabelComponent={() => (
                <View style={styles.centerLabel}>
                  <Text
                    style={[
                      styles.centerValue,
                      { color: m3Colors.onSurface },
                    ]}
                  >
                    {formatCompactCurrency(totalBilled)}
                  </Text>
                  <Text
                    style={[
                      styles.centerSub,
                      { color: m3Colors.onSurfaceVariant },
                    ]}
                  >
                    {t('common.total')}
                  </Text>
                </View>
              )}
            />
          </View>

          <View style={styles.rowsContainer}>
            {items.map((item, idx) => {
              const meta = getMethodMeta(item.method);
              return (
                <View
                  key={item.method}
                  style={[
                    styles.methodRow,
                    idx < items.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: m3Colors.outlineVariant,
                    },
                  ]}
                >
                  <View style={styles.methodLeft}>
                    <View
                      style={[styles.dot, { backgroundColor: meta.color }]}
                    />
                    <View style={styles.methodLabelWrap}>
                      <Text
                        style={[
                          styles.methodName,
                          { color: m3Colors.onSurface },
                        ]}
                        numberOfLines={1}
                      >
                        {meta.label}
                      </Text>
                      <Text
                        style={[
                          styles.methodCount,
                          { color: m3Colors.onSurfaceVariant },
                        ]}
                      >
                        {item.count} {t('analytics.deliveriesCount').toLowerCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.methodRight}>
                    <Text
                      style={[
                        styles.methodAmount,
                        { color: m3Colors.onSurface },
                      ]}
                    >
                      ₹{Math.round(item.billedAmount)}
                    </Text>
                    <Text style={[styles.methodPct, { color: meta.color }]}>
                      {item.percentage}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  chartCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  centerSub: {
    fontSize: 10,
    fontWeight: '600',
  },
  rowsContainer: {
    flex: 1,
    gap: 8,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  methodLabelWrap: {
    flex: 1,
  },
  methodName: {
    fontSize: 13,
    fontWeight: '700',
  },
  methodCount: {
    fontSize: 11,
    marginTop: 1,
  },
  methodRight: {
    alignItems: 'flex-end',
    marginLeft: 6,
  },
  methodAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  methodPct: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  emptyBox: {
    paddingVertical: 28,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default PaymentBreakdownCard;
