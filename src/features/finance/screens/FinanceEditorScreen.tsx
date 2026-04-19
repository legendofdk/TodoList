import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { useMemo, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "@shared/components/AppButton";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { FinanceStackParamList } from "@core/navigation/types";
import { useFinanceStore } from "../model/finance.store";
import { FinanceCategory, FinanceDefaultCategory } from "../model/finance.types";
import { financeCategoryColors, FinanceCategoryIcon, getFinanceCategoryColor } from "../model/finance-category";

const categories: Array<{ value: FinanceDefaultCategory; color: string }> = [
  { value: "Food", color: financeCategoryColors.Food },
  { value: "Shopping", color: financeCategoryColors.Shopping },
  { value: "Bills", color: financeCategoryColors.Bills },
  { value: "Transport", color: financeCategoryColors.Transport },
  { value: "Other", color: financeCategoryColors.Other },
];

type FinanceEditorRoute = RouteProp<FinanceStackParamList, "FinanceEditor">;

export function FinanceEditorScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<FinanceEditorRoute>();
  const { currency, mode, theme } = useAppTheme();
  const { addCustomCategory, customCategories, deleteCustomCategory, addTransaction, deleteTransaction, transactions, updateCustomCategory, updateTransaction } =
    useFinanceStore();
  const transaction = useMemo(
    () => transactions.find((item) => item.id === route.params?.transactionId),
    [route.params?.transactionId, transactions],
  );
  const isEditing = Boolean(transaction);
  const [category, setCategory] = useState<FinanceCategory>(transaction?.category ?? "Food");
  const [name, setName] = useState(transaction?.name ?? "");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [draftCategoryName, setDraftCategoryName] = useState("");
  const [draftCategoryIcon, setDraftCategoryIcon] = useState("");
  const [editingCategoryName, setEditingCategoryName] = useState<string | null>(null);
  const [editingCategoryDraft, setEditingCategoryDraft] = useState("");
  const [editingCategoryIconDraft, setEditingCategoryIconDraft] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(transaction ? new Date(transaction.occurredAt) : new Date()));

  const ink = mode === "dark" ? "#FFFFFF" : "#171930";
  const muted = mode === "dark" ? "#BAC2CB" : "#7E8498";
  const accountBalance = useMemo(
    () => Math.max(0, 1200 - transactions.reduce((sum, item) => sum + item.amount, 0)),
    [transactions],
  );
  const canSubmit = name.trim().length > 0 && Number(amount) > 0;
  const dateOptions = useMemo(() => buildDateOptions(), []);

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }

    const payload = {
      category,
      name: name.trim(),
      amount: Number(amount),
      currency: transaction?.currency ?? currency,
      account: "Master Card",
      occurredAt: mergeDateWithNow(selectedDate).toISOString(),
    };

    if (transaction) {
      updateTransaction(transaction.id, payload);
    } else {
      addTransaction(payload);
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    if (!transaction) {
      return;
    }

    deleteTransaction(transaction.id);
    navigation.goBack();
  };

  const handleCategoryPress = (value: FinanceDefaultCategory) => {
    if (value === "Other") {
      setIsCategoryOpen(false);
      setIsCategoryManagerOpen(true);
      return;
    }

    setCategory(value);
    setIsCategoryOpen(false);
  };

  const handleCreateCustomCategory = () => {
    const nextName = draftCategoryName.trim();
    if (!nextName) {
      return;
    }

    addCustomCategory({ name: nextName, icon: draftCategoryIcon.trim() || undefined });
    setCategory(nextName);
    setDraftCategoryName("");
    setDraftCategoryIcon("");
    setIsCategoryManagerOpen(false);
  };

  const handleSaveEditedCategory = () => {
    if (!editingCategoryName) {
      return;
    }

    const nextName = editingCategoryDraft.trim();
    if (!nextName) {
      return;
    }

    updateCustomCategory(editingCategoryName, {
      name: nextName,
      icon: editingCategoryIconDraft.trim() || undefined,
    });
    if (category === editingCategoryName) {
      setCategory(nextName);
    }
    setEditingCategoryName(null);
    setEditingCategoryDraft("");
    setEditingCategoryIconDraft("");
  };

  const handleDeleteCategory = (value: string) => {
    deleteCustomCategory(value);
    if (category === value) {
      setCategory("Other");
    }
    if (editingCategoryName === value) {
      setEditingCategoryName(null);
      setEditingCategoryDraft("");
      setEditingCategoryIconDraft("");
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={Keyboard.dismiss}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topBar}>
              <Pressable accessibilityRole="button" hitSlop={10} onPress={() => navigation.goBack()} style={styles.backButton}>
                <Text style={[styles.backIcon, { color: ink }]}>←</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handleSubmit}
                style={[
                  styles.topAction,
                  {
                    opacity: canSubmit ? 1 : 0.45,
                  },
                ]}
              >
                <Text style={[styles.topActionText, { color: theme.colors.primary }]}>
                  {isEditing ? "Save" : "Add"}
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.title, { color: ink }]}>{isEditing ? "Edit amount" : "Add amount manually"}</Text>
            <Text style={[styles.helper, { color: muted }]}>
              {isEditing
                ? "Update or remove this transaction without affecting the add new flow."
                : "Track a payment manually and it will show up in Finance using the currency from Settings."}
            </Text>

            <View style={styles.form}>
              <Text style={[styles.fieldLabel, { color: muted }]}>Categorie</Text>
              <View style={[styles.fieldCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <Pressable onPress={() => setIsCategoryOpen((value) => !value)} style={styles.selectTrigger}>
                  <View style={styles.categoryValue}>
                    <View style={[styles.categoryIconWrap, { backgroundColor: getFinanceCategoryColor(category) }]}>
                      <FinanceCategoryIcon category={category} color="#FFFFFF" customCategories={customCategories} size={16} />
                    </View>
                    <Text style={[styles.fieldValue, { color: ink }]}>{category}</Text>
                  </View>
                  <Text style={[styles.chevron, { color: muted }]}>{isCategoryOpen ? "˄" : "˅"}</Text>
                </Pressable>
                {isCategoryOpen ? (
                  <View style={[styles.dropdown, { borderTopColor: theme.colors.border }]}>
                    {categories.map((item) => (
                      <Pressable
                        key={item.value}
                        onPress={() => handleCategoryPress(item.value)}
                        style={styles.dropdownRow}
                      >
                        <View style={[styles.categoryIconWrap, { backgroundColor: item.color }]}>
                          <FinanceCategoryIcon category={item.value} color="#FFFFFF" size={16} />
                        </View>
                        <Text style={[styles.dropdownText, { color: ink }]}>{item.value}</Text>
                      </Pressable>
                    ))}
                    {customCategories.map((item) => (
                      <Pressable
                        key={item.name}
                        onPress={() => {
                          setCategory(item.name);
                          setIsCategoryOpen(false);
                        }}
                        style={styles.dropdownRow}
                      >
                        <View style={[styles.categoryIconWrap, { backgroundColor: financeCategoryColors.Other }]}>
                          <FinanceCategoryIcon category={item.name} color="#FFFFFF" customCategories={customCategories} size={16} />
                        </View>
                        <Text style={[styles.dropdownText, { color: ink }]}>{item.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>

              <Text style={[styles.fieldLabel, { color: muted }]}>Name</Text>
              <TextInput
                onChangeText={setName}
                placeholder="McDonalds"
                placeholderTextColor={muted}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: ink,
                  },
                ]}
                value={name}
              />

              <Text style={[styles.fieldLabel, { color: muted }]}>Amount</Text>
              <View style={[styles.amountCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <View>
                  <View style={styles.amountCurrencyRow}>
                    <Text style={[styles.currencyCode, { color: ink }]}>{currency}</Text>
                    <Text style={[styles.chevron, { color: muted }]}>˅</Text>
                  </View>
                  <Text style={[styles.balanceText, { color: muted }]}>
                    Account balance: {formatCurrency(accountBalance, currency)}
                  </Text>
                </View>
                <TextInput
                  keyboardType="decimal-pad"
                  onChangeText={setAmount}
                  placeholder={currency === "VND" ? "100000" : "100"}
                  placeholderTextColor={muted}
                  style={[styles.amountInput, { color: ink }]}
                  value={amount}
                />
              </View>

              <Text style={[styles.fieldLabel, { color: muted }]}>Date</Text>
              <View style={[styles.fieldCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <Pressable onPress={() => setIsDateOpen((value) => !value)} style={styles.selectTrigger}>
                  <Text style={[styles.fieldValue, { color: ink }]}>{formatDateLabel(selectedDate)}</Text>
                  <Text style={[styles.chevron, { color: muted }]}>{isDateOpen ? "˄" : "˅"}</Text>
                </Pressable>
                {isDateOpen ? (
                  <ScrollView
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    style={[styles.dropdown, styles.scrollDropdown, { borderTopColor: theme.colors.border }]}
                  >
                    {dateOptions.map((item) => (
                      <Pressable
                        key={item.value.toISOString()}
                        onPress={() => {
                          setSelectedDate(item.value);
                          setIsDateOpen(false);
                        }}
                        style={styles.dropdownRow}
                      >
                        <Text style={[styles.dropdownText, { color: ink }]}>{item.label}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : null}
              </View>
            </View>

            <View style={styles.actions}>
              {isEditing ? (
                <Pressable accessibilityRole="button" onPress={handleDelete} style={styles.deleteAction}>
                  <Text style={styles.deleteText}>Delete transaction</Text>
                </Pressable>
              ) : null}
              <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.cancelAction}>
                <Text style={[styles.cancelText, { color: muted }]}>Cancel</Text>
              </Pressable>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      <Modal animationType="fade" onRequestClose={() => setIsCategoryManagerOpen(false)} transparent visible={isCategoryManagerOpen}>
        <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
          <View style={styles.modalBackdrop}>
            <TouchableWithoutFeedback accessible={false} onPress={() => undefined}>
              <View style={[styles.modalCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <Text style={[styles.modalTitle, { color: ink }]}>Manage custom categories</Text>
                <Text style={[styles.modalHelper, { color: muted }]}>
                  Add a category, rename an existing one, or remove it. Deleting a category moves old transactions to Other.
                </Text>

                <View style={styles.modalSection}>
                  <Text style={[styles.fieldLabel, { color: muted }]}>New category</Text>
                  <View style={styles.inlineRow}>
                    <TextInput
                      onChangeText={setDraftCategoryIcon}
                      placeholder="🙂"
                      placeholderTextColor={muted}
                      style={[
                        styles.iconInput,
                        {
                          backgroundColor: theme.colors.background,
                          borderColor: theme.colors.border,
                          color: ink,
                        },
                      ]}
                      value={draftCategoryIcon}
                    />
                    <TextInput
                      onChangeText={setDraftCategoryName}
                      placeholder="Category name"
                      placeholderTextColor={muted}
                      style={[
                        styles.inlineInput,
                        {
                          backgroundColor: theme.colors.background,
                          borderColor: theme.colors.border,
                          color: ink,
                        },
                      ]}
                      value={draftCategoryName}
                    />
                    <Pressable onPress={handleCreateCustomCategory} style={styles.smallAction}>
                      <Text style={styles.smallActionText}>Add</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={[styles.fieldLabel, { color: muted }]}>Your categories</Text>
                  {customCategories.length > 0 ? (
                    customCategories.map((item) => {
                      const isEditingCategory = editingCategoryName === item.name;
                      return (
                        <View
                          key={item.name}
                          style={[
                            styles.categoryManagerRow,
                            isEditingCategory && styles.categoryManagerRowEditing,
                            { borderBottomColor: theme.colors.border },
                          ]}
                        >
                          {isEditingCategory ? (
                            <View style={styles.categoryEditBlock}>
                              <View style={styles.categoryEditFields}>
                                <TextInput
                                  onChangeText={setEditingCategoryIconDraft}
                                  placeholder="🙂"
                                  placeholderTextColor={muted}
                                  style={[
                                    styles.iconInput,
                                    {
                                      backgroundColor: theme.colors.background,
                                      borderColor: theme.colors.border,
                                      color: ink,
                                    },
                                  ]}
                                  value={editingCategoryIconDraft}
                                />
                                <TextInput
                                  onChangeText={setEditingCategoryDraft}
                                  style={[
                                    styles.inlineInput,
                                    styles.categoryManagerInput,
                                    {
                                      backgroundColor: theme.colors.background,
                                      borderColor: theme.colors.border,
                                      color: ink,
                                    },
                                  ]}
                                  value={editingCategoryDraft}
                                />
                              </View>
                              <View style={styles.categoryEditActions}>
                                <Pressable onPress={handleSaveEditedCategory} style={styles.textAction}>
                                  <Text style={[styles.textActionLabel, styles.textActionPrimary]}>Save</Text>
                                </Pressable>
                                <Pressable
                                  onPress={() => {
                                    setEditingCategoryName(null);
                                    setEditingCategoryDraft("");
                                    setEditingCategoryIconDraft("");
                                  }}
                                  style={styles.textAction}
                                >
                                  <Text style={styles.textActionLabel}>Cancel</Text>
                                </Pressable>
                                <Pressable onPress={() => handleDeleteCategory(item.name)} style={styles.textAction}>
                                  <Text style={[styles.textActionLabel, styles.textActionDanger]}>Delete</Text>
                                </Pressable>
                              </View>
                            </View>
                          ) : (
                            <>
                              <Pressable
                                onPress={() => {
                                  setCategory(item.name);
                                  setIsCategoryManagerOpen(false);
                                }}
                                style={styles.categoryPick}
                              >
                                <View style={[styles.categoryIconWrap, { backgroundColor: financeCategoryColors.Other }]}>
                                  <FinanceCategoryIcon category={item.name} color="#FFFFFF" customCategories={customCategories} size={16} />
                                </View>
                                <Text style={[styles.dropdownText, { color: ink }]}>{item.name}</Text>
                              </Pressable>
                              <View style={styles.categoryRowActions}>
                                <Pressable
                                  onPress={() => {
                                    setEditingCategoryName(item.name);
                                    setEditingCategoryDraft(item.name);
                                    setEditingCategoryIconDraft(item.icon ?? "");
                                  }}
                                  style={styles.textAction}
                                >
                                  <Text style={styles.textActionLabel}>Edit</Text>
                                </Pressable>
                                <Pressable onPress={() => handleDeleteCategory(item.name)} style={styles.textAction}>
                                  <Text style={[styles.textActionLabel, styles.textActionDanger]}>Delete</Text>
                                </Pressable>
                              </View>
                            </>
                          )}
                        </View>
                      );
                    })
                  ) : (
                    <Text style={[styles.emptyCategoriesText, { color: muted }]}>No custom categories yet.</Text>
                  )}
                </View>

                <View style={styles.modalActions}>
                  <AppButton variant="secondary" onPress={() => setIsCategoryManagerOpen(false)}>
                    Close
                  </AppButton>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

function buildDateOptions() {
  return Array.from({ length: 14 }, (_, index) => {
    const value = startOfDay(new Date());
    value.setDate(value.getDate() + index);

    return {
      value,
      label: formatDateLabel(value),
    };
  });
}

function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function mergeDateWithNow(value: Date) {
  const now = new Date();
  return new Date(value.getFullYear(), value.getMonth(), value.getDate(), now.getHours(), now.getMinutes(), 0, 0);
}

function formatDateLabel(value: Date) {
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (value.getTime() === today.getTime()) {
    return "Today";
  }

  if (value.getTime() === tomorrow.getTime()) {
    return "Tomorrow";
  }

  return value.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(value);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 24,
    paddingVertical: 6,
  },
  backIcon: {
    fontSize: 28,
    fontWeight: "500",
  },
  topAction: {
    marginBottom: 24,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  topActionText: {
    fontSize: 17,
    fontWeight: "800",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0,
  },
  helper: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 16,
  },
  form: {
    gap: 16,
    marginTop: 38,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: -6,
    paddingHorizontal: 4,
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 58,
    paddingHorizontal: 18,
  },
  fieldCard: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  selectTrigger: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 58,
    paddingHorizontal: 18,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  chevron: {
    fontSize: 20,
    fontWeight: "500",
  },
  categoryValue: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  categoryIconWrap: {
    alignItems: "center",
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    width: 22,
  },
  dropdown: {
    borderTopWidth: 1,
    paddingVertical: 6,
  },
  scrollDropdown: {
    maxHeight: 220,
  },
  dropdownRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 44,
    paddingHorizontal: 18,
  },
  dropdownText: {
    fontSize: 15,
    fontWeight: "500",
  },
  amountCard: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 88,
    paddingHorizontal: 18,
  },
  amountCurrencyRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  currencyCode: {
    fontSize: 18,
    fontWeight: "500",
  },
  balanceText: {
    fontSize: 14,
    marginTop: 8,
  },
  amountInput: {
    fontSize: 34,
    fontWeight: "500",
    minWidth: 110,
    textAlign: "right",
  },
  actions: {
    gap: 18,
    marginTop: 52,
  },
  deleteAction: {
    alignItems: "center",
    paddingVertical: 4,
  },
  deleteText: {
    color: "#D95757",
    fontSize: 15,
    fontWeight: "700",
  },
  cancelAction: {
    alignItems: "center",
    paddingVertical: 10,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "500",
  },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(23, 25, 48, 0.42)",
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
    width: "100%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
  },
  modalHelper: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  modalSection: {
    marginTop: 18,
  },
  inlineRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  inlineInput: {
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    fontSize: 15,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  iconInput: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 22,
    minHeight: 46,
    paddingHorizontal: 10,
    textAlign: "center",
    width: 58,
  },
  smallAction: {
    alignItems: "center",
    backgroundColor: "#6799E8",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 46,
    minWidth: 72,
    paddingHorizontal: 14,
  },
  smallActionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  categoryManagerRow: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingVertical: 6,
  },
  categoryManagerRowEditing: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  categoryEditBlock: {
    width: "100%",
  },
  categoryEditFields: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  categoryEditActions: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  categoryPick: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },
  categoryRowActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    marginLeft: 12,
    flexShrink: 0,
  },
  textAction: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  textActionLabel: {
    color: "#7E8498",
    fontSize: 13,
    fontWeight: "700",
  },
  textActionPrimary: {
    color: "#6799E8",
  },
  textActionDanger: {
    color: "#D95757",
  },
  categoryManagerInput: {
    flex: 1,
    marginVertical: 8,
  },
  emptyCategoriesText: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  modalActions: {
    marginTop: 18,
  },
});
