import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { motion, play, useStill } from "../motion";

const RISE = [0, 160, 320].map((delayMs) =>
  motion({ 0: { y: 0, scale: 0.4, opacity: 0 }, 25: { y: -60, scale: 1.1, opacity: 1 }, 100: { y: -330, scale: 0.9, opacity: 0 } }, { ms: 1100, curve: "ease-out", delayMs, stay: true }),
);
const PLACES = [0.18, 0.62, 0.4];

/** 從小寵物頭上飄起來的愛心；run 改變時重新飄 */
export function PetHearts({ size, run }: { size: number; run: number }) {
  const still = useStill();
  if (still || run === 0) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.front]}>
      {RISE.map((rise, i) => (
        <Animated.Text
          key={i}
          allowFontScaling={false}
          style={[styles.heart, { left: size * PLACES[i]!, top: 0, fontSize: size * 0.24, lineHeight: size * 0.3 }, play(rise, run)]}
        >
          💗
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  front: { zIndex: 1 },
  heart: { position: "absolute" },
});
