import { memo } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";
import { Circle, Path, Svg } from "react-native-svg";

interface Props {
  /** 0 為最小；數字越大禮物越大 */
  rank: number;
  size: number;
  state: "waiting" | "ready" | "given";
}

const BOXES: ImageSourcePropType[] = [
  require("../../../public/toys/gift-pink.webp"),
  require("../../../public/toys/gift-blue.webp"),
  require("../../../public/toys/gift-green.webp"),
  require("../../../public/toys/gift-purple.webp"),
  require("../../../public/toys/gift-orange.webp"),
];

export const GiftBox = memo(function GiftBox({ rank, state, size }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={BOXES[rank % BOXES.length]!}
        fadeDuration={0}
        accessibilityIgnoresInvertColors
        style={{ width: size, height: size }}
      />
      {state === "given" && (
        <Svg style={StyleSheet.absoluteFill} width={size} height={size} viewBox="0 0 100 100">
          <Circle cx="78" cy="76" r="18" fill="#3fae5a" />
          <Path d="m69 76 7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      )}
    </View>
  );
});
