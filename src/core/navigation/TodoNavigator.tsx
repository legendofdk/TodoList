import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TodoDetailScreen } from "@features/todo/screens/TodoDetailScreen";
import { TodoEditorScreen } from "@features/todo/screens/TodoEditorScreen";
import { TodoHomeScreen } from "@features/todo/screens/TodoHomeScreen";
import { TodoStackParamList } from "./types";

const Stack = createNativeStackNavigator<TodoStackParamList>();

export function TodoNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TodoHome" component={TodoHomeScreen} />
      <Stack.Screen name="TodoDetail" component={TodoDetailScreen} />
      <Stack.Screen name="TodoEditor" component={TodoEditorScreen} />
    </Stack.Navigator>
  );
}
