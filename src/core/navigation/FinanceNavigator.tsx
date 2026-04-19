import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { FinanceEditorScreen } from "@features/finance/screens/FinanceEditorScreen";
import { FinanceHomeScreen } from "@features/finance/screens/FinanceHomeScreen";
import { FinanceTransactionsScreen } from "@features/finance/screens/FinanceTransactionsScreen";
import { FinanceStackParamList } from "./types";

const Stack = createNativeStackNavigator<FinanceStackParamList>();

export function FinanceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FinanceHome" component={FinanceHomeScreen} />
      <Stack.Screen name="FinanceTransactions" component={FinanceTransactionsScreen} />
      <Stack.Screen name="FinanceEditor" component={FinanceEditorScreen} />
    </Stack.Navigator>
  );
}
