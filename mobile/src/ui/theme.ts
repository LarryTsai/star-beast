import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const COLORS = {
  night: "#2b2f6b",
  nightDeep: "#1c1f4d",
  panel: "#3a3f86",
  line: "#6a70bd",
  star: "#ffd34d",
  pink: "#ff8fb4",
  ink: "#23264f",
  text: "#ffffff",
  muted: "#d3d7ff",
} as const;

export interface Layout {
  width: number;
  height: number;
  /** 文字與間距的基本單位；平板放大 */
  rem: number;
  tablet: boolean;
  landscape: boolean;
  /** 橫放手機：高度很少，改成左右兩欄 */
  shortLandscape: boolean;
  insets: { top: number; bottom: number; left: number; right: number };
}

export function useLayout(): Layout {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const landscape = width > height;
  const tablet = width >= 700 && height >= 600;
  return {
    width,
    height,
    insets,
    landscape,
    tablet,
    shortLandscape: landscape && height < 500,
    rem: tablet ? 20 : 16,
  };
}
