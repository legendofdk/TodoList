import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { Screen } from "@shared/components/Screen";
import { useAppTheme } from "@core/providers/ThemeProvider";

export function TutorialScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useAppTheme();

  return (
    <Screen>
      <View style={styles.root}>
        <View style={[styles.preview, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={[styles.phone, { backgroundColor: theme.colors.surfaceMuted }]} />
        </View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Organize Pro</Text>
        <Text style={[styles.description, { color: theme.colors.textMuted }]}>
          Plan tasks, calendar events, and finance routines from one mobile workspace.
        </Text>
        <AppButton onPress={() => navigation.replace("MainTabs")}>Get started</AppButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    gap: 22,
  },
  preview: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    height: 260,
    justifyContent: "center",
  },
  phone: {
    borderRadius: 24,
    height: 190,
    width: 112,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
});
