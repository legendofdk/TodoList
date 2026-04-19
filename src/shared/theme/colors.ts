export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryMuted: string;
  danger: string;
  warning: string;
  success: string;
};

export const colors: Record<ThemeMode, ThemeColors> = {
  light: {
    background: "#F9FAFB",
    surface: "#FFFFFF",
    surfaceMuted: "#F1F3F6",
    text: "#171930",
    textMuted: "#52525C",
    border: "#E5E8EB",
    primary: "#2F8BE6",
    primaryMuted: "#DBE6F7",
    danger: "#D60A2E",
    warning: "#F18C27",
    success: "#2F8BE6",
  },
  dark: {
    background: "#0D0F22",
    surface: "#171930",
    surfaceMuted: "#1E203B",
    text: "#FFFFFF",
    textMuted: "#BAC2CB",
    border: "#303146",
    primary: "#4886E8",
    primaryMuted: "#2F3045",
    danger: "#BB476C",
    warning: "#F18C27",
    success: "#4886E8",
  },
};
