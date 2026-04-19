import { createContext, ReactNode, useContext, useEffect, useMemo, useReducer } from "react";
import { loadFinanceData, saveFinanceData } from "./finance.storage";
import { FinanceCategory, FinanceCustomCategory, FinanceData, FinanceTransaction } from "./finance.types";
import { AppCurrency } from "@core/providers/ThemeProvider";

type FinanceState = FinanceData & {
  isReady: boolean;
};

type FinanceInput = {
  category: FinanceCategory;
  name: string;
  amount: number;
  currency: AppCurrency;
  account: string;
  occurredAt: string;
};

type FinanceAction =
  | { type: "hydrate"; data: FinanceData }
  | ({ type: "addTransaction" } & FinanceInput)
  | ({ type: "updateTransaction"; transactionId: string } & FinanceInput)
  | { type: "deleteTransaction"; transactionId: string }
  | { type: "addCustomCategory"; category: FinanceCustomCategory }
  | { type: "updateCustomCategory"; previousName: string; nextCategory: FinanceCustomCategory }
  | { type: "deleteCustomCategory"; name: string };

type FinanceContextValue = FinanceState & {
  addTransaction: (input: FinanceInput) => void;
  updateTransaction: (transactionId: string, input: FinanceInput) => void;
  deleteTransaction: (transactionId: string) => void;
  addCustomCategory: (category: FinanceCustomCategory) => void;
  updateCustomCategory: (previousName: string, nextCategory: FinanceCustomCategory) => void;
  deleteCustomCategory: (name: string) => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

const initialState: FinanceState = {
  customCategories: [],
  transactions: [],
  isReady: false,
};

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    loadFinanceData().then((data) => dispatch({ type: "hydrate", data }));
  }, []);

  useEffect(() => {
    if (state.isReady) {
      saveFinanceData({ customCategories: state.customCategories, transactions: state.transactions });
    }
  }, [state.customCategories, state.isReady, state.transactions]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...state,
      addTransaction: (input) => dispatch({ type: "addTransaction", ...input }),
      updateTransaction: (transactionId, input) => dispatch({ type: "updateTransaction", transactionId, ...input }),
      deleteTransaction: (transactionId) => dispatch({ type: "deleteTransaction", transactionId }),
      addCustomCategory: (category) => dispatch({ type: "addCustomCategory", category }),
      updateCustomCategory: (previousName, nextCategory) =>
        dispatch({ type: "updateCustomCategory", previousName, nextCategory }),
      deleteCustomCategory: (name) => dispatch({ type: "deleteCustomCategory", name }),
    }),
    [state],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinanceStore() {
  const value = useContext(FinanceContext);

  if (!value) {
    throw new Error("useFinanceStore must be used inside FinanceProvider");
  }

  return value;
}

function reducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case "hydrate":
      return { ...action.data, isReady: true };
    case "addTransaction":
      return {
        ...state,
        transactions: [buildTransaction(action), ...state.transactions],
      };
    case "updateTransaction":
      return {
        ...state,
        transactions: state.transactions.map((item) =>
          item.id === action.transactionId ? buildTransaction(action, item.id, item.createdAt) : item,
        ),
      };
    case "deleteTransaction":
      return {
        ...state,
        transactions: state.transactions.filter((item) => item.id !== action.transactionId),
      };
    case "addCustomCategory": {
      const category = normalizeCustomCategory(action.category);
      if (!category || state.customCategories.some((item) => item.name === category.name)) {
        return state;
      }
      return {
        ...state,
        customCategories: [...state.customCategories, category],
      };
    }
    case "updateCustomCategory": {
      const previousName = normalizeCategoryName(action.previousName);
      const nextCategory = normalizeCustomCategory(action.nextCategory);
      if (!previousName || !nextCategory) {
        return state;
      }
      if (
        previousName !== nextCategory.name &&
        state.customCategories.some((item) => item.name === nextCategory.name)
      ) {
        return state;
      }
      return {
        ...state,
        customCategories: state.customCategories.map((item) => (item.name === previousName ? nextCategory : item)),
        transactions: state.transactions.map((item) =>
          item.category === previousName ? { ...item, category: nextCategory.name } : item,
        ),
      };
    }
    case "deleteCustomCategory": {
      const name = normalizeCategoryName(action.name);
      if (!name) {
        return state;
      }
      return {
        ...state,
        customCategories: state.customCategories.filter((item) => item.name !== name),
        transactions: state.transactions.map((item) => (item.category === name ? { ...item, category: "Other" } : item)),
      };
    }
    default:
      return state;
  }
}

function buildTransaction(input: FinanceInput, existingId?: string, createdAt?: string): FinanceTransaction {
  return {
    id: existingId ?? `${Date.now()}-finance`,
    category: input.category,
    name: input.name,
    amount: input.amount,
    currency: input.currency,
    account: input.account,
    occurredAt: input.occurredAt,
    createdAt: createdAt ?? new Date().toISOString(),
  };
}

function normalizeCategoryName(value: string) {
  return value.trim();
}

function normalizeCustomCategory(category: FinanceCustomCategory) {
  const name = normalizeCategoryName(category.name);
  if (!name) {
    return null;
  }

  return {
    name,
    icon: category.icon?.trim() || undefined,
  };
}
