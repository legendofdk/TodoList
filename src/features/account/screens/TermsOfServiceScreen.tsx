import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";
import { useAppTheme } from "@core/providers/ThemeProvider";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By using Organize Pro, you agree to the current local preview terms. If you do not agree, you should stop using the app.",
  },
  {
    title: "2. Local Data Storage",
    body: "The app currently stores task and project data on your device using local storage. You are responsible for maintaining access to your device and its backups.",
  },
  {
    title: "3. Acceptable Use",
    body: "You agree not to misuse the app, attempt unauthorized access, or use the app in a way that disrupts normal operation or damages data integrity.",
  },
  {
    title: "4. Feature Availability",
    body: "Some screens and flows may still be under active development. Features can change without notice while the app is in local preview.",
  },
  {
    title: "5. No Warranty",
    body: "The app is provided as is, without warranties of any kind. We do not guarantee uninterrupted availability, error-free behavior, or fitness for a particular purpose.",
  },
  {
    title: "6. Limitation of Liability",
    body: "To the fullest extent allowed by law, Organize Pro is not liable for data loss, missed deadlines, or indirect damages arising from use of the app.",
  },
  {
    title: "7. Changes to Terms",
    body: "These terms may be updated as the product evolves. Continued use after an update means you accept the revised version.",
  },
];

export function TermsOfServiceScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useAppTheme();

  return (
    <Screen scroll>
      <AppHeader
        title="Terms of Service"
        subtitle="Legal"
        right={
          <AppButton variant="secondary" onPress={() => navigation.goBack()}>
            Back
          </AppButton>
        }
      />
      <View style={styles.content}>
        <View style={[styles.notice, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.noticeTitle, { color: theme.colors.text }]}>Organize Pro Local Preview</Text>
          <Text style={[styles.noticeText, { color: theme.colors.textMuted }]}>
            This version is a local product preview. The text below is a practical draft to support the current feature set until a final legal review is added.
          </Text>
        </View>

        <View style={styles.sectionList}>
          {sections.map((section) => (
            <View key={section.title} style={[styles.sectionCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{section.title}</Text>
              <Text style={[styles.sectionBody, { color: theme.colors.textMuted }]}>{section.body}</Text>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingBottom: 24,
  },
  notice: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  noticeTitle: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0,
  },
  noticeText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 21,
    marginTop: 8,
  },
  sectionList: {
    gap: 12,
  },
  sectionCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
  },
  sectionBody: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 20,
    marginTop: 8,
  },
});
