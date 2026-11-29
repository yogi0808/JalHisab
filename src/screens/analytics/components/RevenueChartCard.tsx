import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BarChart, barDataItem } from 'react-native-gifted-charts';
import { Card } from '@/components/ui';
import { useM3Colors } from '@/theme';
import { useTranslation } from '@/i18n';
import { TimeSeriesPoint } from '@/services/analytics';
import { formatPeriodLabel, formatCompactCurrency } from '../utils';

interface RevenueChartCardProps {
  data: TimeSeriesPoint[];
  granularity: 'daily' | 'monthly';
  locale: string;
}

export function RevenueChartCard({
  data,
  granularity,
  locale,
}: RevenueChartCardProps) {
  const m3Colors = useM3Colors();
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);

  const chartWidth = Math.max(220, windowWidth - 110);

  const activePoint = useMemo(() => {
    if (data.length === 0) return null;
    if (selectedPeriod) {
      const found = data.find((d) => d.period === selectedPeriod);
      if (found) return found;
    }
    return data[data.length - 1];
  }, [data, selectedPeriod]);

  const maxValue = useMemo(() => {
    const rawMax = Math.max(
      ...data.map((d) => Math.max(d.billed, d.collected)),
      10
    );
    return Math.ceil(rawMax * 1.15);
  }, [data]);

  const barData: barDataItem[] = useMemo(() => {
    const items: barDataItem[] = [];
    data.forEach((point) => {
      const label = formatPeriodLabel(point.period, granularity, locale);
      items.push({
        value: point.billed,
        label,
        spacing: 4,
        labelWidth: 44,
        labelTextStyle: {
          color: m3Colors.onSurfaceVariant,
          fontSize: 10,
          fontWeight: '600',
        },
        frontColor: m3Colors.primary,
        onPress: () => setSelectedPeriod(point.period),
      });
      items.push({
        value: point.collected,
        spacing: 18,
        frontColor: m3Colors.tertiary,
        onPress: () => setSelectedPeriod(point.period),
      });
    });
    return items;
  }, [data, granularity, locale, m3Colors]);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Text style={[styles.title, { color: m3Colors.onSurface }]}>
            {t('analytics.revenueTrend')}
          </Text>
          <View
            style={[
              styles.granularityBadge,
              { backgroundColor: m3Colors.surfaceContainerHigh },
            ]}
          >
            <Text
              style={[
                styles.granularityText,
                { color: m3Colors.onSurfaceVariant },
              ]}
            >
              {granularity === 'monthly'
                ? t('analytics.monthly')
                : t('analytics.daily')}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: m3Colors.primary }]}
          />
          <Text
            style={[styles.legendText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('analytics.totalBilled')}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: m3Colors.tertiary }]}
          />
          <Text
            style={[styles.legendText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t('analytics.totalCollected')}
          </Text>
        </View>
      </View>

      {data.length === 0 ? (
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
        <>
          {activePoint && (
            <View
              style={[
                styles.inspectorStrip,
                { backgroundColor: m3Colors.surfaceContainerLow },
              ]}
            >
              <Text
                style={[styles.inspectorDate, { color: m3Colors.onSurface }]}
              >
                {formatPeriodLabel(activePoint.period, granularity, locale)}
              </Text>
              <Text
                style={[styles.inspectorMetric, { color: m3Colors.primary }]}
              >
                {t('analytics.totalBilled')}: ₹{Math.round(activePoint.billed)}
              </Text>
              <Text
                style={[styles.inspectorMetric, { color: m3Colors.tertiary }]}
              >
                {t('analytics.totalCollected')}: ₹
                {Math.round(activePoint.collected)}
              </Text>
            </View>
          )}

          <View style={styles.chartWrapper}>
            <BarChart
              data={barData}
              width={chartWidth}
              height={155}
              barWidth={12}
              initialSpacing={12}
              endSpacing={12}
              roundedTop
              noOfSections={4}
              maxValue={maxValue}
              yAxisThickness={0}
              xAxisThickness={1}
              xAxisColor={m3Colors.outlineVariant}
              rulesColor={m3Colors.outlineVariant}
              rulesType="dashed"
              yAxisTextStyle={{
                color: m3Colors.onSurfaceVariant,
                fontSize: 10,
              }}
              formatYLabel={(val) => formatCompactCurrency(Number(val))}
              isAnimated
              animationDuration={350}
            />
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  granularityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  granularityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inspectorStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  inspectorDate: {
    fontSize: 12,
    fontWeight: '700',
  },
  inspectorMetric: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartWrapper: {
    overflow: 'hidden',
    paddingTop: 4,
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

export default RevenueChartCard;
