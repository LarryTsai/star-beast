import { Image, StyleSheet, View, type ImageSourcePropType, type ImageStyle, type StyleProp } from "react-native";
import { useSeason } from "../season/seasonArt";

const HOME = require("../../../public/backgrounds/home.webp");
const STAR = require("../../../public/ui/star.webp");

interface CoverProps {
  source: ImageSourcePropType;
  /** 原圖寬除以高 */
  ratio: number;
  width: number;
  height: number;
  /** 原圖這個高度比例的位置… */
  imageAnchor: number;
  /** …對齊到畫面上的這個 y */
  screenAnchor: number;
}

/**
 * 等比填滿畫面的背景圖。版面不同時地面位置也不同，所以不是單純置中：
 * 把原圖的某條高度（例如草地）對齊畫面上的某個位置，必要時放大一點。
 */
export function CoverScene({ source, ratio, width, height, imageAnchor, screenAnchor }: CoverProps) {
  if (width <= 0 || height <= 0) return null;
  const imageHeight = Math.max(
    height,
    width / ratio,
    // 對齊點以下要夠鋪到畫面底，以上要夠鋪到畫面頂
    (height - screenAnchor) / (1 - imageAnchor),
    screenAnchor / imageAnchor,
  );
  const imageWidth = imageHeight * ratio;
  const top = Math.min(0, Math.max(height - imageHeight, screenAnchor - imageHeight * imageAnchor));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Image
        source={source}
        fadeDuration={0}
        style={{ position: "absolute", width: imageWidth, height: imageHeight, top, left: (width - imageWidth) / 2 }}
      />
    </View>
  );
}

/** 首頁的樹屋草地背景（1080x1920）；角色腳底踩在原圖 72% 高的草地上，地平線約在 65% */
export function HomeScenery({ width, height, ground }: { width: number; height: number; ground: number }) {
  const season = useSeason();
  return (
    <CoverScene source={season?.home ?? HOME} ratio={1080 / 1920} width={width} height={height} imageAnchor={0.72} screenAnchor={ground} />
  );
}

/** 立體金色星星，和角色身上的星星同一種材質 */
export function StarIcon({ size, dim, style }: { size: number; dim?: boolean; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={STAR}
      fadeDuration={0}
      accessibilityIgnoresInvertColors
      style={[{ width: size, height: size }, dim && { opacity: 0.22 }, style]}
    />
  );
}

const ICONS = {
  book: require("../../../public/ui/book.webp"),
  parent: require("../../../public/ui/parent.webp"),
  back: require("../../../public/ui/back.webp"),
  soundOn: require("../../../public/ui/sound-on.webp"),
  soundOff: require("../../../public/ui/sound-off.webp"),
} satisfies Record<string, ImageSourcePropType>;
export type IconName = keyof typeof ICONS;

/** 立體介面圖示，一律搭配文字或無障礙標籤使用 */
export function UiIcon({ name, size }: { name: IconName; size: number }) {
  return (
    <Image source={ICONS[name]} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />
  );
}
