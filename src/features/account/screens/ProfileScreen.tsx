import { useNavigation } from "@react-navigation/native";
import { StyleSheet, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";

export function ProfileScreen() {
  const navigation = useNavigation<any>();

  return (
    <Screen>
      <AppHeader title="Profile" subtitle="Account" />
      <View style={styles.actions}>
        <AppButton variant="secondary" onPress={() => navigation.navigate("Settings")}>Settings</AppButton>
        <AppButton variant="secondary" onPress={() => navigation.navigate("Premium")}>Premium account</AppButton>
        <AppButton variant="secondary" onPress={() => navigation.navigate("HelpCenter")}>Help center</AppButton>
        <AppButton variant="secondary" onPress={() => navigation.navigate("TermsOfService")}>Terms of service</AppButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 12,
  },
});
