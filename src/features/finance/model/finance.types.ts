import { AppCurrency } from "@core/providers/ThemeProvider";

export type FinancePeriod = "week" | "month" | "year";
export type FinanceDefaultCategory = "Food" | "Shopping" | "Bills" | "Transport" | "Other";
export type FinanceCategory = string;

export type FinanceTransaction = {
  id: string;
  category: FinanceCategory;
  name: string;
  amount: number;
  currency: AppCurrency;
  account: string;
  occurredAt: string;
  createdAt: string;
};

export type FinanceCustomCategory = {
  name: string;
  icon?: string;
};

export type FinanceData = {
  customCategories: FinanceCustomCategory[];
  transactions: FinanceTransaction[];
};
