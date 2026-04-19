import AsyncStorage from "@react-native-async-storage/async-storage";
import { FinanceData } from "./finance.types";

const storageKey = "organize-pro-finance-data";

export async function loadFinanceData(): Promise<FinanceData> {
  const value = await AsyncStorage.getItem(storageKey);

  if (value) {
    try {
      const parsed = JSON.parse(value) as Partial<FinanceData>;
      return {
        customCategories: Array.isArray(parsed.customCategories)
          ? (parsed.customCategories as unknown[])
              .map((item) => {
                if (typeof item === "string" && item.trim().length > 0) {
                  return { name: item.trim() };
                }

                if (
                  item &&
                  typeof item === "object" &&
                  typeof (item as { name?: unknown }).name === "string" &&
                  (item as { name: string }).name.trim().length > 0
                ) {
                  return {
                    name: (item as { name: string }).name.trim(),
                    icon:
                      typeof (item as { icon?: unknown }).icon === "string" && (item as { icon: string }).icon.trim().length > 0
                        ? (item as { icon: string }).icon.trim()
                        : undefined,
                  };
                }

                return null;
              })
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
          : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      };
    } catch {
      return seedFinanceData();
    }
  }

  return seedFinanceData();
}

export async function saveFinanceData(data: FinanceData) {
  await AsyncStorage.setItem(storageKey, JSON.stringify(data));
}

function seedFinanceData(): FinanceData {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  return {
    customCategories: [{ name: "Health", icon: "💊" }, { name: "Travel", icon: "✈️" }],
    transactions: [
      {
        id: "txn-1",
        category: "Shopping",
        name: "Nike Store",
        amount: 130,
        currency: "USD",
        account: "Master Card",
        occurredAt: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 20).toISOString(),
        createdAt: now.toISOString(),
      },
      {
        id: "txn-2",
        category: "Shopping",
        name: "Apple Store",
        amount: 70,
        currency: "USD",
        account: "Master Card",
        occurredAt: new Date(currentYear, currentMonth, 18, 15, 45).toISOString(),
        createdAt: now.toISOString(),
      },
      {
        id: "txn-3",
        category: "Food",
        name: "McDonalds",
        amount: 24,
        currency: "USD",
        account: "Cash",
        occurredAt: new Date(currentYear, currentMonth, 17, 12, 15).toISOString(),
        createdAt: now.toISOString(),
      },
      {
        id: "txn-4",
        category: "Bills",
        name: "Internet bill",
        amount: 55,
        currency: "USD",
        account: "Master Card",
        occurredAt: new Date(currentYear, currentMonth, 1, 9, 0).toISOString(),
        createdAt: now.toISOString(),
      },
    ],
  };
}
