import { Dimensions, PixelRatio } from "react-native";

const BASE_WIDTH = 375;

export function scale(value: number) {
  const { width } = Dimensions.get("window");
  return PixelRatio.roundToNearestPixel((width / BASE_WIDTH) * value);
}

export function moderateScale(value: number, factor = 0.5) {
  return value + (scale(value) - value) * factor;
}
