import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";
import { useAppTheme } from "@core/providers/ThemeProvider";

const faqItems = [
  {
    title: "How do I create a new task?",
    body: "Open the ToDo tab, tap the plus button, then choose Add single task. You can set title, priority, and deadline before saving.",
  },
  {
    title: "How do project tasks work?",
    body: "A project groups tasks under one card. When you create a project, you can define starter tasks and edit each one later from the project checklist.",
  },
  {
    title: "Where is my data stored?",
    body: "The app currently stores data on the device using local storage. Your tasks stay on the device unless a cloud sync feature is added later.",
  },
  {
    title: "How does Calendar decide what to show?",
    body: "Calendar uses each task deadline. Days with at least one task are marked, and tapping a day shows all tasks scheduled for that date.",
  },
];

export function HelpCenterScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useAppTheme();

  return (
    <Screen scroll>
      <AppHeader
        title="Help Center"
        subtitle="Support"
        right={
          <AppButton variant="secondary" onPress={() => navigation.goBack()}>
            Back
          </AppButton>
        }
      />
      <View style={styles.content}>
        <View style={[styles.hero, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Need help with Organize Pro?</Text>
          <Text style={[styles.heroText, { color: theme.colors.textMuted }]}>
            Start with the quick answers below. They cover the current task, project, calendar, and local storage flows in the app.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick support</Text>
          <View style={styles.infoList}>
            <InfoRow label="Support email" value="support@organizepro.app" themeText={theme.colors.text} themeMuted={theme.colors.textMuted} />
            <InfoRow label="Response time" value="Within 1-2 business days" themeText={theme.colors.text} themeMuted={theme.colors.textMuted} />
            <InfoRow label="App version" value="0.1.0 local preview" themeText={theme.colors.text} themeMuted={theme.colors.textMuted} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>FAQ</Text>
          <View style={styles.faqList}>
            {faqItems.map((item) => (
              <View key={item.title} style={[styles.faqCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <Text style={[styles.faqTitle, { color: theme.colors.text }]}>{item.title}</Text>
                <Text style={[styles.faqBody, { color: theme.colors.textMuted }]}>{item.body}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

function InfoRow({
  label,
  value,
  themeText,
  themeMuted,
}: {
  label: string;
  value: string;
  themeText: string;
  themeMuted: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: themeMuted }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: themeText }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 22,
    paddingBottom: 24,
  },
  hero: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0,
  },
  heroText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 21,
    marginTop: 8,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 0,
  },
  infoList: {
    gap: 10,
  },
  infoRow: {
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  faqList: {
    gap: 12,
  },
  faqCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  faqTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
  },
  faqBody: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 20,
    marginTop: 8,
  },
});
