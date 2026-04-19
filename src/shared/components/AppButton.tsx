import { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useAppTheme } from "@core/providers/ThemeProvider";

type AppButtonProps = {
  children: ReactNode;
  onPress?: () => void;
  variant?: "primary" | "secondary";
};

export function AppButton({ children, onPress, variant = "primary" }: AppButtonProps) {
  const { theme } = useAppTheme();
  const isPrimary = variant === "primary";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        {
          backgroundColor: isPrimary ? theme.colors.primary : theme.colors.surfaceMuted,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text style={[styles.label, { color: isPrimary ? "#FFFFFF" : theme.colors.text }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    borderRadius: 8,
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  label: {
    fontSize: 16,
    fontWeight: "800",
  },
});
