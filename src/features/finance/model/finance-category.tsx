import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Text } from "react-native";
import { FinanceCategory, FinanceCustomCategory, FinanceDefaultCategory } from "./finance.types";

export const financeCategoryColors: Record<FinanceDefaultCategory, string> = {
  Food: "#FD9371",
  Shopping: "#C787D4",
  Bills: "#FFC92C",
  Transport: "#4D8AEB",
  Other: "#8F96A8",
};

export function isDefaultFinanceCategory(category: FinanceCategory): category is FinanceDefaultCategory {
  return category === "Food" || category === "Shopping" || category === "Bills" || category === "Transport" || category === "Other";
}

export function getFinanceCategoryColor(category: FinanceCategory) {
  if (isDefaultFinanceCategory(category)) {
    return financeCategoryColors[category];
  }

  const palette = ["#8D63C7", "#FD9371", "#4D8AEB", "#FFC92C", "#5FC4B8", "#E490B7"];
  const hash = Array.from(category).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

export function findCustomFinanceCategory(customCategories: FinanceCustomCategory[], category: FinanceCategory) {
  return customCategories.find((item) => item.name === category);
}

export function FinanceCategoryIcon({
  category,
  color = "#FFFFFF",
  customCategories = [],
  size = 20,
}: {
  category: FinanceCategory;
  color?: string;
  customCategories?: FinanceCustomCategory[];
  size?: number;
}) {
  const customCategory = findCustomFinanceCategory(customCategories, category);
  if (customCategory?.icon) {
    return (
      <Text style={{ color, fontSize: size * 0.9, lineHeight: size * 1.05 }}>
        {customCategory.icon}
      </Text>
    );
  }

  switch (isDefaultFinanceCategory(category) ? category : "Other") {
    case "Food":
      return (
        <Svg height={size} viewBox="0 0 24 24" width={size}>
          <Path
            d="M7 3v7M10 3v7M7 8.5h3M8.5 10.5V21M15 3c2 2 2 6 0 8v10"
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
          />
        </Svg>
      );
    case "Shopping":
      return (
        <Svg height={size} viewBox="0 0 24 24" width={size}>
          <Path
            d="M8 9V7a4 4 0 0 1 8 0v2M6 9h12l-1 10H7L6 9Z"
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
          />
        </Svg>
      );
    case "Bills":
      return (
        <Svg height={size} viewBox="0 0 24 24" width={size}>
          <Rect
            fill="none"
            height="14"
            rx="2.5"
            stroke={color}
            strokeLinejoin="round"
            strokeWidth={1.8}
            width="18"
            x="3"
            y="5"
          />
          <Circle cx="12" cy="12" fill="none" r="2.4" stroke={color} strokeWidth={1.8} />
          <Path d="M6.5 12h.01M17.5 12h.01" fill="none" stroke={color} strokeLinecap="round" strokeWidth={2.2} />
        </Svg>
      );
    case "Transport":
      return (
        <Svg height={size} viewBox="0 0 24 24" width={size}>
          <Path
            d="M7 16h10l-1-5.5A2 2 0 0 0 14 9H10a2 2 0 0 0-2 1.5L7 16ZM8 16v2M16 16v2M9 18.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2ZM15 18.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
          />
        </Svg>
      );
    case "Other":
    default:
      return (
        <Svg height={size} viewBox="0 0 24 24" width={size}>
          <Circle cx="6" cy="12" fill={color} r="1.8" />
          <Circle cx="12" cy="12" fill={color} r="1.8" />
          <Circle cx="18" cy="12" fill={color} r="1.8" />
        </Svg>
      );
  }
}
