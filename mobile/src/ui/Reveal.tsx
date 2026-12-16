import { memo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { G, Path, Svg } from "react-native-svg";
import { motion, play, useStill } from "../motion";

const POP = css.keyframes({
  "0%": { transform: [{ scale: 0.1 }, { rotate: "-30deg" }] },
  "65%": { transform: [{ scale: 1.15 }, { rotate: "6deg" }] },
  "100%": { transform: [{ scale: 1 }, { rotate: "0deg" }] },
});
const SPIN = motion({ 0: { rotate: 0 }, 100: { rotate: 360 } }, { ms: 14_000, times: "infinite", curve: "linear" });

/** 打開禮物或貼紙時，東西彈出來，後面有光芒慢慢轉 */
export function Reveal({ size, children }: { size: number; children: ReactNode }) {
  const still = useStill();
  return (
    <View style={[styles.reveal, { width: size * 1.5, height: size * 1.5 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, still ? undefined : play(SPIN)]}>
        <Rays />
      </Animated.View>
      <Animated.View
        style={
          still
            ? undefined
            : { animationName: POP, animationDuration: 800, animationTimingFunction: "ease-out", animationFillMode: "both" }
        }
      >
        {children}
      </Animated.View>
    </View>
  );
}

const WEDGES = 12;

const Rays = memo(function Rays() {
  const point = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${50 + 50 * Math.cos(angle)} ${50 + 50 * Math.sin(angle)}`;
  };
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <G fill="#ffe27a" opacity={0.28}>
        {Array.from({ length: WEDGES }, (_, i) => {
          const start = (360 / WEDGES) * i;
          return <Path key={i} d={`M50 50L${point(start)}A50 50 0 0 1 ${point(start + 13)}z`} />;
        })}
      </G>
    </Svg>
  );
});

const styles = StyleSheet.create({
  reveal: { alignItems: "center", justifyContent: "center" },
});
