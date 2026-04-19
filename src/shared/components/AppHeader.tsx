import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { moderateScale } from "@shared/theme";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
};

export function AppHeader({ title, subtitle, right }: AppHeaderProps) {
  const { theme } = useAppTheme();

  return (
    <View style={styles.root}>
      <View style={styles.copy}>
        {subtitle ? <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>{subtitle}</Text> : null}
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 20,
    paddingTop: 8,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    marginBottom: 4,
  },
  title: {
    fontSize: moderateScale(30),
    fontWeight: "800",
  },
});
