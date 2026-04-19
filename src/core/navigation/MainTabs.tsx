import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";
import { CalendarHomeScreen } from "@features/calendar/screens/CalendarHomeScreen";
import { ProfileScreen } from "@features/account/screens/ProfileScreen";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { FinanceNavigator } from "./FinanceNavigator";
import { MainTabParamList } from "./types";
import { TodoNavigator } from "./TodoNavigator";

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  const { theme } = useAppTheme();

  return (
    <Tab.Navigator
      initialRouteName="Calendar"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
          marginTop: 4,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 87,
          paddingBottom: 18,
          paddingTop: 10,
        },
      }}
    >
      <Tab.Screen
        name="Calendar"
        component={CalendarHomeScreen}
        options={{
          title: "Calendar",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20, fontWeight: "900" }}>□</Text>,
        }}
      />
      <Tab.Screen
        name="TodoStack"
        component={TodoNavigator}
        options={{
          title: "List",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 22, fontWeight: "900" }}>✓</Text>,
        }}
      />
      <Tab.Screen
        name="Finance"
        component={FinanceNavigator}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20, fontWeight: "900" }}>▥</Text>,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20, fontWeight: "900" }}>○</Text>,
        }}
      />
    </Tab.Navigator>
  );
}
