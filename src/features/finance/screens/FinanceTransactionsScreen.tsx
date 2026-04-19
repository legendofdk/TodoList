import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { FinanceCategoryIcon, getFinanceCategoryColor } from "../model/finance-category";
import { useFinanceStore } from "../model/finance.store";
import { FinanceTransaction } from "../model/finance.types";

type MonthGroup = {
  key: string;
  label: string;
  monthDate: Date;
  total: number;
  transactions: FinanceTransaction[];
};

export function FinanceTransactionsScreen() {
  const navigation = useNavigation<any>();
  const { currency, mode, theme } = useAppTheme();
  const { customCategories, transactions } = useFinanceStore();
  const ink = mode === "dark" ? "#FFFFFF" : "#171930";
  const muted = mode === "dark" ? "#BAC2CB" : "#7E8498";
  const card = mode === "dark" ? "#1E203B" : "#FFFFFF";

  const monthGroups = useMemo(() => buildMonthGroups(transactions), [transactions]);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(monthGroups[0]?.key ?? null);
  const selectedMonth = monthGroups.find((item) => item.key === selectedMonthKey) ?? monthGroups[0] ?? null;
  const monthTransactions = selectedMonth?.transactions ?? [];
  const categorySummary = useMemo(() => buildCategorySummary(monthTransactions), [monthTransactions]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backAction}>
            <Text style={[styles.backText, { color: ink }]}>Back</Text>
          </Pressable>
        </View>

        <Text style={[styles.title, { color: ink }]}>All transactions</Text>
        <Text style={[styles.helper, { color: muted }]}>
          Pick a month, review the spend by category, then open any transaction to edit it.
        </Text>

        {monthGroups.length > 0 ? (
          <>
            <ScrollView
              contentContainerStyle={styles.monthChips}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.monthPicker}
            >
              {monthGroups.map((month) => {
                const isSelected = month.key === selectedMonth?.key;
                return (
                  <Pressable
                    key={month.key}
                    onPress={() => setSelectedMonthKey(month.key)}
                    style={[
                      styles.monthChip,
                      {
                        backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                        borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.monthChipLabel, { color: isSelected ? "#FFFFFF" : ink }]}>{month.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selectedMonth ? (
              <>
                <View style={[styles.monthCard, { backgroundColor: card, shadowOpacity: mode === "dark" ? 0 : 0.04 }]}>
                  <View style={styles.monthHeader}>
                    <View style={styles.monthHeaderCopy}>
                      <Text style={[styles.monthTitle, { color: ink }]}>{selectedMonth.label}</Text>
                      <Text style={[styles.monthMeta, { color: muted }]}>
                        {monthTransactions.length} transaction{monthTransactions.length === 1 ? "" : "s"}
                      </Text>
                    </View>
                    <Text style={[styles.monthTotal, { color: ink }]}>{formatCurrency(selectedMonth.total, currency)}</Text>
                  </View>

                  <View style={[styles.monthDivider, { backgroundColor: theme.colors.border }]} />

                  <Text style={[styles.summaryTitle, { color: ink }]}>Category summary</Text>
                  <View style={styles.summaryList}>
                    {categorySummary.length > 0 ? (
                      categorySummary.map((item) => (
                        <View
                          key={item.category}
                          style={[styles.summaryRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                        >
                          <View style={[styles.summaryIcon, { backgroundColor: item.color }]}>
                            <FinanceCategoryIcon category={item.category} color="#FFFFFF" customCategories={customCategories} size={16} />
                          </View>
                          <View style={styles.summaryCopy}>
                            <Text numberOfLines={1} style={[styles.summaryCategory, { color: ink }]}>
                              {item.category}
                            </Text>
                            <Text style={[styles.summaryCount, { color: muted }]}>
                              {item.count} item{item.count === 1 ? "" : "s"}
                            </Text>
                          </View>
                          <Text style={[styles.summaryValue, { color: ink }]}>{formatCurrency(item.total, currency)}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.emptyInline, { color: muted }]}>No spending in this month yet.</Text>
                    )}
                  </View>
                </View>

                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: ink }]}>{selectedMonth.label}</Text>
                    <Text style={[styles.sectionMeta, { color: muted }]}>All items</Text>
                  </View>
                  <View style={[styles.sectionCard, { backgroundColor: card, shadowOpacity: mode === "dark" ? 0 : 0.04 }]}>
                    {monthTransactions.length > 0 ? (
                      monthTransactions.map((item, index) => (
                        <Pressable
                          key={item.id}
                          onPress={() => navigation.navigate("FinanceEditor", { transactionId: item.id })}
                          style={[styles.row, index !== monthTransactions.length - 1 && [styles.rowBorder, { borderBottomColor: theme.colors.border }]]}
                        >
                          <View style={[styles.avatar, { backgroundColor: getFinanceCategoryColor(item.category) }]}>
                            <FinanceCategoryIcon category={item.category} color="#FFFFFF" customCategories={customCategories} size={20} />
                          </View>
                          <View style={styles.rowCopy}>
                            <Text numberOfLines={1} style={[styles.rowTitle, { color: ink }]}>
                              {item.name}
                            </Text>
                            <Text numberOfLines={1} style={[styles.rowMeta, { color: muted }]}>
                              {item.category}
                            </Text>
                          </View>
                          <View style={styles.rowAmountWrap}>
                            <Text style={[styles.rowAmount, { color: ink }]}>-{formatCurrency(item.amount, currency)}</Text>
                            <Text style={[styles.rowMeta, { color: muted }]}>{formatTransactionTime(item.occurredAt)}</Text>
                          </View>
                        </Pressable>
                      ))
                    ) : (
                      <View style={styles.emptyWrap}>
                        <Text style={[styles.emptyTitle, { color: ink }]}>No transactions in this month</Text>
                        <Text style={[styles.emptyText, { color: muted }]}>Switch to another month or add a new transaction.</Text>
                      </View>
                    )}
                  </View>
                </View>
              </>
            ) : null}
          </>
        ) : (
          <View style={[styles.emptyState, { backgroundColor: card, shadowOpacity: mode === "dark" ? 0 : 0.04 }]}>
            <Text style={[styles.emptyTitle, { color: ink }]}>No transactions yet</Text>
            <Text style={[styles.emptyText, { color: muted }]}>Add a transaction from Finance to start building monthly summaries.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function buildMonthGroups(transactions: FinanceTransaction[]): MonthGroup[] {
  const groups = new Map<string, FinanceTransaction[]>();

  [...transactions]
    .sort((left, right) => new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime())
    .forEach((item) => {
      const date = new Date(item.occurredAt);
      const monthDate = new Date(date.getFullYear(), date.getMonth(), 1);
      const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
      const current = groups.get(key) ?? [];
      current.push(item);
      groups.set(key, current);
    });

  return Array.from(groups.entries())
    .map(([key, items]) => {
      const firstDate = new Date(items[0].occurredAt);
      const monthDate = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);

      return {
        key,
        label: monthDate.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric",
        }),
        monthDate,
        total: items.reduce((sum, item) => sum + item.amount, 0),
        transactions: items,
      };
    })
    .sort((left, right) => right.monthDate.getTime() - left.monthDate.getTime());
}

function buildCategorySummary(transactions: FinanceTransaction[]) {
  const summary = new Map<string, { total: number; count: number }>();

  transactions.forEach((item) => {
    const current = summary.get(item.category) ?? { total: 0, count: 0 };
    current.total += item.amount;
    current.count += 1;
    summary.set(item.category, current);
  });

  return Array.from(summary.entries())
    .map(([category, value]) => ({
      category,
      color: getFinanceCategoryColor(category),
      count: value.count,
      total: value.total,
    }))
    .sort((left, right) => right.total - left.total);
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(value);
}

function formatTransactionTime(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
  });
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  backAction: {
    paddingVertical: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: "700",
  },
  title: {
    marginTop: 12,
    fontSize: 28,
    fontWeight: "900",
  },
  helper: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
  },
  monthPicker: {
    marginTop: 22,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  monthChips: {
    gap: 10,
    paddingRight: 20,
  },
  monthChip: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
  },
  monthChipLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  monthCard: {
    marginTop: 20,
    padding: 18,
    borderRadius: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  monthHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  monthMeta: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "500",
  },
  monthTotal: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "right",
  },
  monthDivider: {
    height: 1,
    marginTop: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  summaryList: {
    marginTop: 12,
    gap: 10,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCopy: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  summaryCategory: {
    fontSize: 15,
    fontWeight: "700",
  },
  summaryCount: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "500",
  },
  summaryValue: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "800",
  },
  section: {
    marginTop: 22,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
  },
  sectionMeta: {
    fontSize: 13,
    fontWeight: "600",
  },
  sectionCard: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  rowBorder: {
    borderBottomWidth: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  rowMeta: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "500",
  },
  rowAmountWrap: {
    alignItems: "flex-end",
    marginLeft: 12,
  },
  rowAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyState: {
    marginTop: 24,
    borderRadius: 12,
    padding: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  emptyWrap: {
    paddingHorizontal: 18,
    paddingVertical: 22,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
  },
  emptyInline: {
    fontSize: 14,
    lineHeight: 20,
  },
});
