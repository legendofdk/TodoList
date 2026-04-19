import { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useAppTheme } from "@core/providers/ThemeProvider";

type IconButtonProps = {
  label: string;
  children: ReactNode;
  onPress?: () => void;
};

export function IconButton({ label, children, onPress }: IconButtonProps) {
  const { theme } = useAppTheme();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        {
          backgroundColor: theme.colors.surfaceMuted,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.text }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  label: {
    fontSize: 20,
    fontWeight: "800",
  },
});
