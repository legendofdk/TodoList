import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";
import { AppCurrency, useAppTheme } from "@core/providers/ThemeProvider";

const currencies: AppCurrency[] = ["USD", "EUR", "VND"];

export function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { currency, preference, setCurrency, setPreference, theme } = useAppTheme();

  return (
    <Screen scroll>
      <AppHeader
        title="Settings"
        subtitle="Preferences"
        right={
          <AppButton variant="secondary" onPress={() => navigation.goBack()}>
            Back
          </AppButton>
        }
      />

      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Theme</Text>
          <Text style={[styles.cardDescription, { color: theme.colors.textMuted }]}>
            Choose how the app should look across Calendar, ToDo, Finance, and account screens.
          </Text>
          <View style={styles.optionList}>
            {(["light", "dark", "system"] as const).map((item) => (
              <AppButton key={item} onPress={() => setPreference(item)} variant={preference === item ? "primary" : "secondary"}>
                {item}
              </AppButton>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Currency</Text>
          <Text style={[styles.cardDescription, { color: theme.colors.textMuted }]}>
            Finance uses this currency by default when adding a new amount manually.
          </Text>
          <View style={styles.optionList}>
            {currencies.map((item) => (
              <AppButton key={item} onPress={() => setCurrency(item)} variant={currency === item ? "primary" : "secondary"}>
                {item}
              </AppButton>
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  card: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 0,
  },
  cardDescription: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 20,
    marginTop: 8,
  },
  optionList: {
    gap: 10,
    marginTop: 14,
  },
});
