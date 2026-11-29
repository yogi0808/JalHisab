import { BottomSheet } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { useM3Colors } from "@/theme";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface DateRangePickerSheetProps {
  visible: boolean;
  initialStartDate: string | null;
  initialEndDate: string | null;
  onDismiss: () => void;
  onApply: (startDate: string, endDate: string) => void;
}

export function formatLocalDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDateISO(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DateRangePickerSheet({
  visible,
  initialStartDate,
  initialEndDate,
  onDismiss,
  onApply,
}: DateRangePickerSheetProps) {
  const m3Colors = useM3Colors();
  const { t, language } = useTranslation();

  const locale =
    language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN";

  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [draftStart, setDraftStart] = useState<string | null>(initialStartDate);
  const [draftEnd, setDraftEnd] = useState<string | null>(initialEndDate);

  useEffect(() => {
    if (visible) {
      const baseDate = initialStartDate
        ? parseLocalDateISO(initialStartDate)
        : new Date();
      setViewYear(baseDate.getFullYear());
      setViewMonth(baseDate.getMonth());
      setDraftStart(initialStartDate);
      setDraftEnd(initialEndDate);
    }
  }, [visible, initialStartDate, initialEndDate]);

  const monthTitle = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString(locale, { month: "long", year: "numeric" });
  }, [viewYear, viewMonth, locale]);

  const canGoNextMonth =
    viewYear < today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth < today.getMonth());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(formatLocalDateISO(new Date(viewYear, viewMonth, day)));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handleDayPress = (dateISO: string) => {
    if (dateISO > todayISO) return;

    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(dateISO);
      setDraftEnd(null);
    } else {
      if (dateISO === draftStart) {
        setDraftEnd(null);
      } else if (dateISO < draftStart) {
        setDraftEnd(draftStart);
        setDraftStart(dateISO);
      } else {
        setDraftEnd(dateISO);
      }
    }
  };

  const applyPreset = (daysBack: number, singleDay = false) => {
    const end = new Date();
    if (singleDay) {
      end.setDate(end.getDate() - daysBack);
      const iso = formatLocalDateISO(end);
      setDraftStart(iso);
      setDraftEnd(iso);
      setViewYear(end.getFullYear());
      setViewMonth(end.getMonth());
    } else {
      const start = new Date();
      start.setDate(start.getDate() - (daysBack - 1));
      const startISO = formatLocalDateISO(start);
      const endISO = formatLocalDateISO(end);
      setDraftStart(startISO);
      setDraftEnd(endISO);
      setViewYear(end.getFullYear());
      setViewMonth(end.getMonth());
    }
  };

  const formatPreviewDate = (iso: string) => {
    try {
      return parseLocalDateISO(iso).toLocaleDateString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  const selectionSummary = useMemo(() => {
    if (!draftStart) return t("history.selectDateRange");
    if (!draftEnd || draftEnd === draftStart) {
      return formatPreviewDate(draftStart);
    }
    return `${formatPreviewDate(draftStart)} – ${formatPreviewDate(draftEnd)}`;
  }, [draftStart, draftEnd, locale, t]);

  const handleApplyPress = () => {
    if (!draftStart) return;
    onApply(draftStart, draftEnd ?? draftStart);
  };

  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      snapPoints={[{ fraction: 0.75 }, "full"]}
      style={styles.sheetContent}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View
          style={[
            styles.headerIconCircle,
            { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
        >
          <SymbolView
            name={{
              ios: "calendar",
              android: "calendar_month",
              web: "calendar_month",
            }}
            size={20}
            tintColor={m3Colors.primary}
          />
        </View>
        <View style={styles.headerTitleBox}>
          <Text style={[styles.title, { color: m3Colors.onSurface }]}>
            {t("history.selectDateRange")}
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                color: draftStart
                  ? m3Colors.primary
                  : m3Colors.onSurfaceVariant,
              },
            ]}
          >
            {selectionSummary}
          </Text>
        </View>
      </View>

      {/* Quick Presets */}
      <View style={styles.presetsRow}>
        <TouchableOpacity
          style={[
            styles.presetChip,
            {
              backgroundColor: m3Colors.surfaceContainerHigh,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
          onPress={() => applyPreset(1, true)}
        >
          <Text style={[styles.presetText, { color: m3Colors.onSurface }]}>
            {t("common.yesterday")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.presetChip,
            {
              backgroundColor: m3Colors.surfaceContainerHigh,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
          onPress={() => applyPreset(7)}
        >
          <Text style={[styles.presetText, { color: m3Colors.onSurface }]}>
            {t("history.last7Days")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.presetChip,
            {
              backgroundColor: m3Colors.surfaceContainerHigh,
              borderColor: m3Colors.outlineVariant,
            },
          ]}
          onPress={() => applyPreset(30)}
        >
          <Text style={[styles.presetText, { color: m3Colors.onSurface }]}>
            {t("history.last30Days")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthNavRow}>
        <TouchableOpacity
          onPress={handlePrevMonth}
          style={[
            styles.navBtn,
            { backgroundColor: m3Colors.surfaceContainer },
          ]}
          hitSlop={6}
        >
          <SymbolView
            name={{
              ios: "chevron.left",
              android: "chevron_left",
              web: "chevron_left",
            }}
            size={18}
            tintColor={m3Colors.onSurface}
          />
        </TouchableOpacity>

        <Text style={[styles.monthNavTitle, { color: m3Colors.onSurface }]}>
          {monthTitle}
        </Text>

        <TouchableOpacity
          onPress={handleNextMonth}
          disabled={!canGoNextMonth}
          style={[
            styles.navBtn,
            {
              backgroundColor: m3Colors.surfaceContainer,
              opacity: canGoNextMonth ? 1 : 0.35,
            },
          ]}
          hitSlop={6}
        >
          <SymbolView
            name={{
              ios: "chevron.right",
              android: "chevron_right",
              web: "chevron_right",
            }}
            size={18}
            tintColor={m3Colors.onSurface}
          />
        </TouchableOpacity>
      </View>

      {/* Weekday Headers */}
      <View style={styles.weekRow}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekCell}>
            <Text
              style={[styles.weekText, { color: m3Colors.onSurfaceVariant }]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {calendarDays.map((dateISO, idx) => {
          if (!dateISO) {
            return <View key={`empty-${idx}`} style={styles.dayCell} />;
          }

          const dayNum = Number(dateISO.split("-")[2]);
          const isFuture = dateISO > todayISO;
          const isTodayCell = dateISO === todayISO;
          const isStart = dateISO === draftStart;
          const isEnd = dateISO === draftEnd;
          const isSelected = isStart || isEnd;
          const isInRange =
            Boolean(draftStart && draftEnd) &&
            dateISO > (draftStart as string) &&
            dateISO < (draftEnd as string);

          return (
            <TouchableOpacity
              key={dateISO}
              disabled={isFuture}
              activeOpacity={0.7}
              onPress={() => handleDayPress(dateISO)}
              style={[
                styles.dayCell,
                isInRange && {
                  backgroundColor: m3Colors.primaryContainer,
                },
              ]}
            >
              <View
                style={[
                  styles.dayInner,
                  isSelected && {
                    backgroundColor: m3Colors.primary,
                  },
                  !isSelected &&
                    isTodayCell && {
                      borderWidth: 1.5,
                      borderColor: m3Colors.primary,
                    },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: isSelected
                        ? m3Colors.onPrimary
                        : isInRange
                          ? m3Colors.onPrimaryContainer
                          : isFuture
                            ? m3Colors.outline
                            : m3Colors.onSurface,
                    },
                    isSelected && styles.dayTextSelected,
                  ]}
                >
                  {dayNum}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Hint */}
      <Text style={[styles.hintText, { color: m3Colors.onSurfaceVariant }]}>
        {t("history.tapToSelectEnd")}
      </Text>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          onPress={onDismiss}
          style={[
            styles.actionBtn,
            { backgroundColor: m3Colors.surfaceContainerHigh },
          ]}
        >
          <Text
            style={[styles.actionBtnText, { color: m3Colors.onSurfaceVariant }]}
          >
            {t("common.cancel")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleApplyPress}
          disabled={!draftStart}
          style={[
            styles.actionBtn,
            styles.applyBtn,
            {
              backgroundColor: m3Colors.primary,
              opacity: draftStart ? 1 : 0.45,
            },
          ]}
        >
          <SymbolView
            name={{ ios: "checkmark", android: "check", web: "check" }}
            size={16}
            tintColor={m3Colors.onPrimary}
          />
          <Text style={[styles.actionBtnText, { color: m3Colors.onPrimary }]}>
            {t("history.applyFilter")}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  headerIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleBox: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  presetsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: "600",
  },
  monthNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  monthNavTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekCell: {
    width: "14.2857%",
    alignItems: "center",
    paddingVertical: 4,
  },
  weekText: {
    fontSize: 11,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
    aspectRatio: 1.2,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 1,
  },
  dayInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 13,
    fontWeight: "600",
  },
  dayTextSelected: {
    fontWeight: "800",
  },
  hintText: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtn: {
    flex: 2,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
});

export default DateRangePickerSheet;
