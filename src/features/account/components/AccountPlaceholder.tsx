import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";
import { useAppTheme } from "@core/providers/ThemeProvider";

type AccountPlaceholderProps = {
  title: string;
  subtitle?: string;
  description: string;
  showBack?: boolean;
};

export function AccountPlaceholder({ title, subtitle, description, showBack = true }: AccountPlaceholderProps) {
  const navigation = useNavigation<any>();
  const { theme } = useAppTheme();

  return (
    <Screen>
      <AppHeader
        title={title}
        subtitle={subtitle}
        right={showBack ? <AppButton variant="secondary" onPress={() => navigation.goBack()}>Back</AppButton> : undefined}
      />
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.copy, { color: theme.colors.textMuted }]}>{description}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  copy: {
    fontSize: 15,
    lineHeight: 22,
  },
});
