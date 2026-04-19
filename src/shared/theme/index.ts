import { colors, ThemeMode } from "./colors";
import { radius } from "./radius";
import { shadows } from "./shadows";
import { spacing } from "./spacing";
import { typography } from "./typography";

export type { ThemeColors, ThemeMode, ThemePreference } from "./colors";
export { colors };
export { moderateScale, scale } from "./scale";
export { radius, shadows, spacing, typography };

export function buildTheme(mode: ThemeMode) {
  return {
    mode,
    colors: colors[mode],
    radius,
    shadows,
    spacing,
    typography,
  };
}
