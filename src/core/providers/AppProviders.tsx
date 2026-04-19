import { ReactNode } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider, useAppTheme } from "./ThemeProvider";
import { FinanceProvider } from "@features/finance/model/finance.store";
import { TodoProvider } from "@features/todo/model/todo.store";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationShell>
          <TodoProvider>
            <FinanceProvider>{children}</FinanceProvider>
          </TodoProvider>
        </NavigationShell>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function NavigationShell({ children }: AppProvidersProps) {
  const { navigationTheme } = useAppTheme();

  return <NavigationContainer theme={navigationTheme}>{children}</NavigationContainer>;
}
