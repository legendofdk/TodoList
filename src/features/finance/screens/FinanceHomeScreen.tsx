import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient as SvgLinearGradient, Path, Rect, Stop } from "react-native-svg";
import { ScrollView as GestureScrollView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { useFinanceStore } from "../model/finance.store";
import { FinanceCategoryIcon, getFinanceCategoryColor } from "../model/finance-category";
import { FinancePeriod, FinanceTransaction } from "../model/finance.types";

const periodOptions: FinancePeriod[] = ["week", "month", "year"];
const chartModes = ["ring", "wave", "bar"] as const;
type ChartMode = (typeof chartModes)[number];

export function FinanceHomeScreen() {
  const navigation = useNavigation<any>();
  const { currency, mode, theme } = useAppTheme();
  const { customCategories, transactions } = useFinanceStore();
  const { width: windowWidth } = useWindowDimensions();
  const [period, setPeriod] = useState<FinancePeriod>("week");
  const [chartMode, setChartMode] = useState<ChartMode>("ring");
  const isDark = mode === "dark";
  const ink = isDark ? "#FFFFFF" : "#171930";
  const muted = isDark ? "#BAC2CB" : "#7E8498";
  const card = isDark ? "#1E203B" : "#FFFFFF";
  const filteredTransactions = useMemo(
    () => transactions.filter((item) => isInPeriod(new Date(item.occurredAt), period)),
    [period, transactions],
  );
  const totalSpent = useMemo(
    () => filteredTransactions.reduce((sum, item) => sum + item.amount, 0),
    [filteredTransactions],
  );
  const budgetTarget = Math.max(500, Math.ceil(totalSpent * 1.35));
  const progress = Math.min(totalSpent / budgetTarget, 0.94);
  const todayTransactions = useMemo(
    () => filteredTransactions.filter((item) => isSameDay(new Date(item.occurredAt), new Date())),
    [filteredTransactions],
  );
  const listItems = todayTransactions.length > 0 ? todayTransactions : filteredTransactions;
  const previewItems = listItems.slice(0, 10);
  const chartData = useMemo(() => buildChartData(filteredTransactions, period), [filteredTransactions, period]);
  const categoryLegend = useMemo(() => buildCategoryLegend(filteredTransactions), [filteredTransactions]);
  const viewportChartWidth = Math.max(290, Math.min(windowWidth - 72, 420));
  const chartWidth = useMemo(() => {
    const baseWidth = viewportChartWidth;
    if (chartMode === "ring") {
      return baseWidth;
    }

    if (period === "month") {
      return Math.max(baseWidth, chartData.labels.length * 26);
    }

    return baseWidth;
  }, [chartData.labels.length, chartMode, period, viewportChartWidth]);

  const handleToggleChartMode = () => {
    const currentIndex = chartModes.indexOf(chartMode);
    const nextIndex = (currentIndex + 1) % chartModes.length;
    setChartMode(chartModes[nextIndex]);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: ink }]}>Finance</Text>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" onPress={handleToggleChartMode} style={styles.headerIconButton}>
              <ChartModeIcon color={ink} mode={chartMode} />
            </Pressable>
            <Pressable onPress={() => navigation.navigate("FinanceEditor")}>
              <Text style={[styles.headerIcon, { color: ink }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.segmented}>
          {periodOptions.map((item) => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              style={[
                styles.segmentChip,
                {
                  backgroundColor: period === item ? "#6799E8" : theme.colors.surface,
                  borderColor: period === item ? "#6799E8" : theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.segmentText, { color: period === item ? "#FFFFFF" : ink }]}>{capitalize(item)}</Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.chartCard, { backgroundColor: card, shadowOpacity: isDark ? 0 : 0.04 }]}>
          {chartMode === "ring" ? (
            <>
              <ChartSurface
                labels={chartData.labels}
                mode={chartMode}
                progress={progress}
                series={chartData.series}
                segments={categoryLegend}
                textMuted={muted}
              />
              <View style={styles.chartCenter}>
                <Text style={[styles.chartAmount, { color: ink }]}>{formatCurrency(totalSpent, currency)}</Text>
                <Text style={[styles.chartCaption, { color: muted }]}>Amount spent this {period}</Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.chartSummary}>
                <Text style={[styles.chartSummaryAmount, { color: ink }]}>{formatCurrency(totalSpent, currency)}</Text>
                <Text style={[styles.chartSummaryCaption, { color: muted }]}>Amount spent this {period}</Text>
              </View>
              <ChartSurface
                labels={chartData.labels}
                mode={chartMode}
                progress={progress}
                series={chartData.series}
                textMuted={muted}
                viewportWidth={viewportChartWidth}
                width={chartWidth}
              />
            </>
          )}
          <View style={styles.legend}>
            {chartMode === "ring" && categoryLegend.length > 0 ? (
              categoryLegend.map((item) => (
                <LegendDot key={item.category} color={item.color} label={item.category} muted={muted} />
              ))
            ) : chartMode === "ring" ? (
              <LegendDot color="#8D63C7" label="Spent" muted={muted} />
            ) : null}
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: ink }]}>{todayTransactions.length > 0 ? "Today" : capitalize(period)}</Text>
        </View>

        <View style={[styles.listCard, { backgroundColor: card, shadowOpacity: isDark ? 0 : 0.04 }]}>
          {previewItems.length > 0 ? (
            previewItems.map((item, index) => (
              <TransactionRow
                customCategories={customCategories}
                key={item.id}
                item={item}
                currency={currency}
                isLast={index === previewItems.length - 1}
                muted={muted}
                onPress={() => navigation.navigate("FinanceEditor", { transactionId: item.id })}
                text={ink}
              />
            ))
          ) : (
            <View style={styles.emptyWrap}>
              <Text style={[styles.emptyTitle, { color: ink }]}>No transactions yet</Text>
              <Text style={[styles.emptyText, { color: muted }]}>Add an amount manually to start tracking your spending.</Text>
            </View>
          )}
        </View>
        <Pressable onPress={() => navigation.navigate("FinanceTransactions")} style={styles.viewAllAction}>
          <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>View all</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProgressRing({
  progress,
  segments = [],
}: {
  progress: number;
  segments?: Array<{ category: string; color: string; total: number }>;
}) {
  const radius = 106;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const normalizedSegments =
    segments.length > 0
      ? segments
      : [
          {
            category: "Spent",
            color: "#8D63C7",
            total: 1,
          },
        ];
  const total = normalizedSegments.reduce((sum, item) => sum + item.total, 0) || 1;
  let accumulated = 0;

  return (
    <Svg height={250} width={250}>
      <Defs>
        <SvgLinearGradient id="financeProgress" x1="0%" x2="100%" y1="100%" y2="0%">
          <Stop offset="0%" stopColor="#E4A7CC" />
          <Stop offset="100%" stopColor="#7D5AC3" />
        </SvgLinearGradient>
      </Defs>
      <Circle cx="125" cy="125" fill="none" r={radius} stroke="#E7E8ED" strokeWidth="20" />
      {normalizedSegments.map((segment, index) => {
        const segmentLength = (segment.total / total) * circumference * progress;
        const offset = circumference - accumulated;
        accumulated += segmentLength;

        return (
          <Circle
            key={`${segment.category}-${index}`}
            cx="125"
            cy="125"
            fill="none"
            r={radius}
            rotation="-130"
            origin="125, 125"
            stroke={segment.color}
            strokeDasharray={`${segmentLength} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="butt"
            strokeWidth="20"
          />
        );
      })}
      {segments.length === 0 ? (
        <Circle
          cx="125"
          cy="125"
          fill="none"
          r={radius}
          rotation="-130"
          origin="125, 125"
          stroke="url(#financeProgress)"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="butt"
          strokeWidth="20"
        />
      ) : null}
    </Svg>
  );
}

function WaveChart({
  labels,
  series,
  textMuted,
  width,
}: {
  labels: string[];
  series: number[];
  textMuted: string;
  width: number;
}) {
  const chartHeight = 220;
  const points = buildLinePoints(series, width, chartHeight, 26);
  const areaPath = `${points.path} L ${width - 18} ${chartHeight - 38} L 18 ${chartHeight - 38} Z`;

  return (
    <View style={[styles.chartFrame, { width }]}>
      <Svg height={chartHeight} width={width}>
        <Defs>
          <SvgLinearGradient id="financeWaveFill" x1="0%" x2="0%" y1="0%" y2="100%">
            <Stop offset="0%" stopColor="#8D63C7" stopOpacity="0.38" />
            <Stop offset="100%" stopColor="#E4A7CC" stopOpacity="0.08" />
          </SvgLinearGradient>
          <SvgLinearGradient id="financeWaveStroke" x1="0%" x2="100%" y1="100%" y2="0%">
            <Stop offset="0%" stopColor="#E4A7CC" />
            <Stop offset="100%" stopColor="#7D5AC3" />
          </SvgLinearGradient>
        </Defs>
        <Line stroke="#ECEEF4" strokeWidth="1" x1="18" x2={width - 18} y1={chartHeight - 38} y2={chartHeight - 38} />
        <Path d={areaPath} fill="url(#financeWaveFill)" />
        <Path d={points.path} fill="none" stroke="url(#financeWaveStroke)" strokeLinecap="round" strokeWidth="8" />
      </Svg>
      <ChartLabels labels={labels} positions={points.positions} textMuted={textMuted} width={width} />
    </View>
  );
}

function BarChart({
  labels,
  series,
  textMuted,
  width,
}: {
  labels: string[];
  series: number[];
  textMuted: string;
  width: number;
}) {
  const height = 220;
  const chartHeight = 150;
  const maxValue = Math.max(...series, 1);
  const plotLeft = 14;
  const plotRight = width - 14;
  const plotWidth = plotRight - plotLeft;
  const slotWidth = plotWidth / Math.max(series.length, 1);
  const barWidth =
    labels.length >= 28
      ? Math.max(8, Math.min(12, Math.floor(slotWidth * 0.5)))
      : Math.max(12, Math.min(18, Math.floor(slotWidth * 0.62)));
  const labelPositions = series.map((_, index) => plotLeft + slotWidth * index + slotWidth / 2);

  return (
    <View style={[styles.chartFrame, { width }]}>
      <Svg height={height} width={width}>
        <Defs>
          <SvgLinearGradient id="financeBarFill" x1="0%" x2="0%" y1="100%" y2="0%">
            <Stop offset="0%" stopColor="#E4A7CC" />
            <Stop offset="100%" stopColor="#7D5AC3" />
          </SvgLinearGradient>
        </Defs>
        <Line stroke="#ECEEF4" strokeWidth="1" x1="18" x2={width - 18} y1={height - 38} y2={height - 38} />
        {series.map((value, index) => {
          const barHeight = Math.max(12, (value / maxValue) * chartHeight);
          const centerX = labelPositions[index];
          return (
            <Rect
              key={`${index}-${value}`}
              fill="url(#financeBarFill)"
              height={barHeight}
              rx="2"
              width={barWidth}
              x={centerX - barWidth / 2}
              y={height - 38 - barHeight}
            />
          );
        })}
      </Svg>
      <ChartLabels labels={labels} positions={labelPositions} textMuted={textMuted} width={width} />
    </View>
  );
}

function ChartLabels({
  labels,
  positions,
  textMuted,
  width,
}: {
  labels: string[];
  positions: number[];
  textMuted: string;
  width: number;
}) {
  const labelWidth = getChartLabelWidth(labels.length);
  const visibleLabels = buildVisibleLabels(labels, positions, width);

  return (
    <View style={[styles.chartLabelsRow, { width }]}>
      {visibleLabels.map(({ label, position, key }) => (
        <Text
          key={key}
          numberOfLines={1}
          style={[
            styles.chartLabelText,
            {
              color: textMuted,
              left: position - labelWidth / 2,
              width: labelWidth,
            },
          ]}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}

function ChartSurface({
  mode,
  progress,
  series,
  labels,
  textMuted,
  viewportWidth,
  width,
  segments,
}: {
  mode: ChartMode;
  progress: number;
  series: number[];
  labels: string[];
  textMuted: string;
  viewportWidth?: number;
  width?: number;
  segments?: Array<{ category: string; color: string; total: number }>;
}) {
  const contentWidth = width ?? 320;

  if (mode === "wave") {
    const chart = <WaveChart labels={labels} series={series} textMuted={textMuted} width={contentWidth} />;
    return viewportWidth && contentWidth > viewportWidth ? (
      <GestureScrollView
        bounces
        directionalLockEnabled
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        style={[styles.horizontalChartViewport, { width: viewportWidth }]}
        contentContainerStyle={styles.horizontalChartContent}
      >
        <View style={{ width: contentWidth }}>{chart}</View>
      </GestureScrollView>
    ) : (
      chart
    );
  }

  if (mode === "bar") {
    const chart = <BarChart labels={labels} series={series} textMuted={textMuted} width={contentWidth} />;
    return viewportWidth && contentWidth > viewportWidth ? (
      <GestureScrollView
        bounces
        directionalLockEnabled
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        style={[styles.horizontalChartViewport, { width: viewportWidth }]}
        contentContainerStyle={styles.horizontalChartContent}
      >
        <View style={{ width: contentWidth }}>{chart}</View>
      </GestureScrollView>
    ) : (
      chart
    );
  }

  return <ProgressRing progress={progress} segments={segments} />;
}

function ChartModeIcon({ mode, color }: { mode: ChartMode; color: string }) {
  if (mode === "wave") {
    return (
      <Svg height={24} viewBox="0 0 24 24" width={24}>
        <Path
          d="M3 15c2.2 0 2.8-6 5-6s2.8 8 5 8 2.8-5 5-5 2.8 2 3 2"
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    );
  }

  if (mode === "bar") {
    return (
      <Svg height={24} viewBox="0 0 24 24" width={24}>
        <Rect fill={color} height="9" rx="1.5" width="3.5" x="4" y="11" />
        <Rect fill={color} height="13" rx="1.5" width="3.5" x="10.25" y="7" />
        <Rect fill={color} height="17" rx="1.5" width="3.5" x="16.5" y="3" />
      </Svg>
    );
  }

  return (
    <Svg height={24} viewBox="0 0 24 24" width={24}>
      <Circle cx="12" cy="12" fill="none" r="8.4" stroke={color} strokeWidth={1.8} />
      <Path d="M12 3.6A8.4 8.4 0 0 1 20.4 12" fill="none" stroke={color} strokeLinecap="round" strokeWidth={1.8} />
    </Svg>
  );
}

function LegendDot({ color, label, muted }: { color: string; label: string; muted: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text numberOfLines={2} style={[styles.legendLabel, { color: muted }]}>
        {label}
      </Text>
    </View>
  );
}

function TransactionRow({
  item,
  currency,
  isLast,
  muted,
  onPress,
  text,
  customCategories,
}: {
  item: FinanceTransaction;
  currency: string;
  isLast: boolean;
  muted: string;
  onPress?: () => void;
  text: string;
  customCategories: { name: string; icon?: string }[];
}) {
  return (
    <Pressable onPress={onPress} style={[styles.row, !isLast && styles.rowBorder]}>
      <View style={[styles.avatar, { backgroundColor: getFinanceCategoryColor(item.category) }]}>
        <FinanceCategoryIcon category={item.category} color="#FFFFFF" customCategories={customCategories} size={22} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, { color: text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.rowMeta, { color: muted }]}>{item.category}</Text>
      </View>
      <View style={styles.rowAmountWrap}>
        <Text style={[styles.rowAmount, { color: text }]}>-{formatCurrency(item.amount, currency)}</Text>
        <Text style={[styles.rowMeta, { color: muted }]}>{formatTime(item.occurredAt)}</Text>
      </View>
      <Text style={[styles.rowArrow, { color: muted }]}>›</Text>
    </Pressable>
  );
}

function isInPeriod(date: Date, period: FinancePeriod) {
  const now = new Date();

  if (period === "year") {
    return date.getFullYear() === now.getFullYear();
  }

  if (period === "month") {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }

  const start = new Date(now);
  const day = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - day);
  start.setHours(0, 0, 0, 0);

  return date >= start;
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(value);
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildCategoryLegend(transactions: FinanceTransaction[]) {
  const totals = new Map<string, number>();

  transactions.forEach((item) => {
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
  });

  return Array.from(totals.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8)
    .map(([category, total]) => ({
      category,
      color: getFinanceCategoryColor(category),
      total,
    }));
}

function buildChartData(transactions: FinanceTransaction[], period: FinancePeriod) {
  const now = new Date();
  const labels = buildChartLabels(period);
  const bucketCount = labels.length;
  const series = Array.from({ length: bucketCount }, () => 0);

  transactions.forEach((item) => {
    const date = new Date(item.occurredAt);

    if (period === "year") {
      series[date.getMonth()] += item.amount;
      return;
    }

    if (period === "month") {
      const bucket = Math.min(bucketCount - 1, date.getDate() - 1);
      series[bucket] += item.amount;
      return;
    }

    const start = new Date(now);
    const weekday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - weekday);
    start.setHours(0, 0, 0, 0);
    const diff = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    if (diff >= 0 && diff < bucketCount) {
      series[diff] += item.amount;
    }
  });

  return {
    labels,
    series: series.map((value) => Math.max(value, 8)),
  };
}

function buildChartLabels(period: FinancePeriod) {
  if (period === "year") {
    return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  }

  if (period === "month") {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, index) => `${index + 1}`);
  }

  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
}

function buildLinePoints(series: number[], width: number, height: number, topPadding: number) {
  const left = 14;
  const right = width - 14;
  const bottom = height - 38;
  const maxValue = Math.max(...series, 1);
  const stepX = series.length > 1 ? (right - left) / (series.length - 1) : 0;

  const points = series.map((value, index) => {
    const x = left + index * stepX;
    const y = bottom - (value / maxValue) * (bottom - topPadding);
    return { x, y };
  });

  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return {
    path,
    positions: points.map((point) => point.x),
  };
}

function buildVisibleLabels(labels: string[], positions: number[], width: number) {
  const items: Array<{ key: string; label: string; position: number }> = [];
  const labelWidth = getChartLabelWidth(labels.length);
  const minGap = labels.length >= 28 ? 4 : labels.length >= 14 ? 18 : labels.length >= 8 ? 28 : 16;
  const stride = labels.length >= 28 ? 3 : labels.length >= 20 ? 2 : labels.length >= 10 ? 2 : 1;
  let lastShownX = Number.NEGATIVE_INFINITY;

  labels.forEach((label, index) => {
    const isLast = index === labels.length - 1;
    if (stride > 1 && index % stride !== 0 && !isLast) {
      return;
    }

    const position = positions[index];
    const left = position - labelWidth / 2;
    const right = position + labelWidth / 2;
    const clampedLeft = Math.max(0, Math.min(width - labelWidth, left));

    if (clampedLeft - lastShownX < minGap && !isLast) {
      return;
    }

    items.push({
      key: `${label}-${index}`,
      label,
      position: Math.max(labelWidth / 2, Math.min(width - labelWidth / 2, position)),
    });
    lastShownX = right;
  });

  return items;
}

function getChartLabelWidth(labelCount: number) {
  if (labelCount >= 28) {
    return 22;
  }

  if (labelCount >= 14) {
    return 30;
  }

  return 42;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingBottom: 26,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: 0,
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 18,
  },
  headerIconButton: {
    alignItems: "center",
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  headerIcon: {
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 30,
  },
  segmented: {
    flexDirection: "row",
    gap: 14,
    marginTop: 28,
  },
  segmentChip: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    minHeight: 44,
    justifyContent: "center",
  },
  segmentText: {
    fontSize: 15,
    fontWeight: "700",
  },
  chartCard: {
    alignItems: "center",
    borderRadius: 12,
    marginTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 14,
    paddingTop: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  chartCenter: {
    alignItems: "center",
    position: "absolute",
    top: 108,
  },
  chartAmount: {
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 0,
  },
  chartSummary: {
    alignItems: "center",
    marginBottom: 14,
    marginTop: 6,
    paddingHorizontal: 12,
  },
  chartSummaryAmount: {
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 0,
  },
  chartSummaryCaption: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 6,
  },
  chartCaption: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 6,
  },
  chartFrame: {
    alignItems: "center",
  },
  horizontalChartViewport: {
    alignSelf: "center",
  },
  horizontalChartContent: {
    paddingHorizontal: 14,
  },
  chartLabelsRow: {
    height: 18,
    marginTop: 6,
    position: "relative",
  },
  chartLabelText: {
    fontSize: 11,
    fontWeight: "700",
    position: "absolute",
    textAlign: "center",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "stretch",
    justifyContent: "flex-start",
    marginTop: 10,
    maxWidth: 320,
    width: "100%",
  },
  legendItem: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 2,
    width: "25%",
  },
  legendDot: {
    borderRadius: 6,
    height: 10,
    width: 10,
  },
  legendLabel: {
    flex: 1,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "600",
    minWidth: 0,
  },
  listHeader: {
    marginTop: 24,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "900",
  },
  listCard: {
    borderRadius: 12,
    marginTop: 12,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  rowBorder: {
    borderBottomColor: "#E9EBF2",
    borderBottomWidth: 1,
  },
  avatar: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  rowCopy: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  rowMeta: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 3,
  },
  rowAmountWrap: {
    alignItems: "flex-end",
    flexDirection: "column",
    marginLeft: 12,
  },
  rowAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  rowArrow: {
    fontSize: 28,
    lineHeight: 28,
    marginLeft: 8,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  emptyText: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 20,
    marginTop: 6,
  },
  viewAllAction: {
    alignItems: "center",
    paddingVertical: 12,
  },
  viewAllText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
