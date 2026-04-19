import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppProviders } from "./src/core/providers/AppProviders";
import { RootNavigator } from "./src/core/navigation/RootNavigator";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProviders>
        <RootNavigator />
      </AppProviders>
    </GestureHandlerRootView>
  );
}
