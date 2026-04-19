import AsyncStorage from "@react-native-async-storage/async-storage";
import { DarkTheme, DefaultTheme, Theme as NavigationTheme } from "@react-navigation/native";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { buildTheme, ThemeMode, ThemePreference } from "@shared/theme";

const storageKey = "organize-pro-theme";
const currencyStorageKey = "organize-pro-currency";

export type AppCurrency = "USD" | "EUR" | "VND";

type ThemeContextValue = {
  mode: ThemeMode;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => Promise<void>;
  currency: AppCurrency;
  setCurrency: (currency: AppCurrency) => Promise<void>;
  toggleTheme: () => Promise<void>;
  theme: ReturnType<typeof buildTheme>;
  navigationTheme: NavigationTheme;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemMode = useColorScheme() === "dark" ? "dark" : "light";
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [currency, setCurrencyState] = useState<AppCurrency>("USD");

  useEffect(() => {
    AsyncStorage.getItem(storageKey).then((value) => {
      if (value === "light" || value === "dark" || value === "system") {
        setPreferenceState(value);
      }
    });
    AsyncStorage.getItem(currencyStorageKey).then((value) => {
      if (value === "USD" || value === "EUR" || value === "VND") {
        setCurrencyState(value);
      }
    });
  }, []);

  const mode: ThemeMode = preference === "system" ? systemMode : preference;
  const theme = useMemo(() => buildTheme(mode), [mode]);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = mode === "dark" ? DarkTheme : DefaultTheme;

    return {
      ...base,
      colors: {
        ...base.colors,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        primary: theme.colors.primary,
      },
    };
  }, [mode, theme]);

  const setPreference = async (nextPreference: ThemePreference) => {
    setPreferenceState(nextPreference);
    await AsyncStorage.setItem(storageKey, nextPreference);
  };

  const setCurrency = async (nextCurrency: AppCurrency) => {
    setCurrencyState(nextCurrency);
    await AsyncStorage.setItem(currencyStorageKey, nextCurrency);
  };

  const toggleTheme = async () => {
    await setPreference(mode === "dark" ? "light" : "dark");
  };

  const value = useMemo(
    () => ({ mode, preference, setPreference, currency, setCurrency, toggleTheme, theme, navigationTheme }),
    [currency, mode, preference, theme, navigationTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error("useAppTheme must be used inside ThemeProvider");
  }

  return value;
}
