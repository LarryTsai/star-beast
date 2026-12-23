import { StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { useStill } from "../motion";

const FALL = css.keyframes({
  "0%": { opacity: 0, transform: [{ translateY: -30 }, { translateX: 0 }, { rotate: "0deg" }] },
  "10%": { opacity: 0.9 },
  "50%": { transform: [{ translateY: 260 }, { translateX: 18 }, { rotate: "180deg" }] },
  "90%": { opacity: 0.9 },
  "100%": { opacity: 0, transform: [{ translateY: 540 }, { translateX: -6 }, { rotate: "360deg" }] },
});

/** 位置、大小、速度都固定，每次打開看起來一樣自然，不用每次重算 */
const FLAKES = [
  [4, 14, 9000, 0], [14, 20, 11000, 3200], [23, 12, 8000, 6100], [33, 18, 10000, 1500],
  [42, 13, 9500, 7400], [51, 22, 12000, 2600], [60, 12, 8500, 5200], [69, 17, 10500, 800],
  [78, 14, 9000, 4300], [86, 20, 11500, 6800], [94, 12, 8000, 2100], [47, 15, 13000, 9300],
] as const;

/** 聖誕期間首頁飄的雪，春節換成梅花花瓣；不擋住觸控，減少動畫時不顯示 */
export function Snowfall({ flake = "❄" }: { flake?: string }) {
  const still = useStill();
  if (still) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {FLAKES.map(([left, size, ms, delay]) => (
        <Animated.Text
          key={left}
          style={[
            styles.flake,
            {
              left: `${left}%`,
              fontSize: size,
              animationName: FALL,
              animationDuration: ms,
              animationDelay: delay,
              animationIterationCount: "infinite",
              animationTimingFunction: "linear",
              animationFillMode: "both",
            },
          ]}
        >
          {flake}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flake: { position: "absolute", top: 0, color: "#ffffff", textShadowColor: "#8fb3e8", textShadowRadius: 4 },
});
