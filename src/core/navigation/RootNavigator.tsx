import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HelpCenterScreen } from "@features/account/screens/HelpCenterScreen";
import { OrderSummaryScreen } from "@features/account/screens/OrderSummaryScreen";
import { PremiumAccountScreen } from "@features/account/screens/PremiumAccountScreen";
import { SettingsScreen } from "@features/account/screens/SettingsScreen";
import { TermsOfServiceScreen } from "@features/account/screens/TermsOfServiceScreen";
import { TutorialScreen } from "@features/onboarding/screens/TutorialScreen";
import { MainTabs } from "./MainTabs";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="MainTabs" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={TutorialScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Premium" component={PremiumAccountScreen} />
      <Stack.Screen name="OrderSummary" component={OrderSummaryScreen} />
      <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
    </Stack.Navigator>
  );
}
