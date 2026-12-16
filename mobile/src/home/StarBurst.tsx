import { useEffect, useRef, useState, type ComponentRef, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  css,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useStill } from "../motion";
import { StarIcon } from "../ui/Scenery";
import { COLORS, useLayout } from "../ui/theme";

/** 大星星飛進星星數字的時間；數字在這時候才加上去 */
export const ARRIVE_MS = 1250;

const POP_MS = 420;
const HOLD_MS = 330;
const FLY_MS = ARRIVE_MS - POP_MS - HOLD_MS;
const SPARKLES = 10;

interface Props {
  /** 每次加星星 id 都會改變；count 是這次加了幾顆 */
  flight: { id: number; count: number };
  /** 星星數字旁的星星，大星星最後飛到這裡 */
  target: RefObject<ComponentRef<typeof View> | null>;
}

/** 拿到星星時，一顆大星星在畫面中間蹦出來、閃一下，再飛進星星數字 */
export function StarBurst({ flight, target }: Props) {
  const still = useStill();
  const { width, height, tablet } = useLayout();
  const layer = useRef<ComponentRef<typeof View>>(null);
  const [shown, setShown] = useState<{ id: number; count: number }>();
  const size = tablet ? 220 : 160;

  const scale = useSharedValue(0);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const turn = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (still || flight.id === 0 || flight.count <= 0) return;
    const from = { x: width / 2, y: height * 0.42 };
    const start = (to: { x: number; y: number }) => {
      setShown(flight);
      x.set(from.x);
      y.set(from.y);
      turn.set(-40);
      scale.set(0);
      opacity.set(1);
      const fly = { duration: FLY_MS, easing: Easing.in(Easing.cubic) };
      scale.set(
        withSequence(
          withSpring(1, { damping: 7, stiffness: 180 }),
          withDelay(HOLD_MS - 120, withTiming(0.16, fly)),
        ),
      );
      turn.set(withSequence(withSpring(0, { damping: 8 }), withDelay(HOLD_MS - 120, withTiming(200, fly))));
      x.set(withDelay(POP_MS + HOLD_MS, withTiming(to.x, fly)));
      y.set(withDelay(POP_MS + HOLD_MS, withTiming(to.y, fly)));
      opacity.set(withDelay(ARRIVE_MS - 60, withTiming(0, { duration: 120 })));
    };
    const fallback = { x: width / 2, y: 60 };
    const icon = target.current;
    const frame = layer.current;
    if (!icon || !frame) return start(fallback);
    frame.measureInWindow((frameX, frameY) =>
      icon.measureInWindow((iconX, iconY, iconW, iconH) =>
        start(iconW > 0 ? { x: iconX - frameX + iconW / 2, y: iconY - frameY + iconH / 2 } : fallback),
      ),
    );
  }, [flight, still, width, height, target, x, y, turn, scale, opacity]);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(undefined), ARRIVE_MS + 100);
    return () => clearTimeout(timer);
  }, [shown]);

  const star = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [
      { translateX: x.get() - size / 2 },
      { translateY: y.get() - size / 2 },
      { rotate: `${turn.get()}deg` },
      { scale: scale.get() },
    ],
  }));

  return (
    <View ref={layer} style={StyleSheet.absoluteFill} pointerEvents="none">
      {shown && (
        <>
          {/* 光圈和小星星留在原地閃開，大星星自己飛走 */}
          <View style={[styles.center, { left: width / 2, top: height * 0.42 }]}>
            <Animated.View style={[styles.halo, { width: size * 1.6, height: size * 1.6, borderRadius: size }, HALO]} />
            {Array.from({ length: SPARKLES }, (_, i) => (
              <View key={i} style={[styles.ray, { transform: [{ rotate: `${(360 / SPARKLES) * i}deg` }] }]}>
                <Animated.Text style={[styles.sparkle, SPARKLE]}>★</Animated.Text>
              </View>
            ))}
          </View>
          <Animated.View style={[styles.star, { width: size, height: size }, star]}>
            <StarIcon size={size} />
            {shown.count > 1 && (
              <Animated.Text style={[styles.plus, { fontSize: size * 0.26 }]}>{`+${shown.count}`}</Animated.Text>
            )}
          </Animated.View>
        </>
      )}
    </View>
  );
}

/** 和 App 圖示同一顆會笑的星星 */

const HALO = {
  animationName: css.keyframes({
    "0%": { opacity: 0.9, transform: [{ scale: 0.2 }] },
    "100%": { opacity: 0, transform: [{ scale: 1.3 }] },
  }),
  animationDuration: 700,
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
} as const;

const SPARKLE = {
  animationName: css.keyframes({
    "0%": { opacity: 1, transform: [{ translateY: 0 }, { scale: 0.4 }] },
    "70%": { opacity: 1 },
    "100%": { opacity: 0, transform: [{ translateY: -130 }, { scale: 1.1 }] },
  }),
  animationDuration: 750,
  animationDelay: 80,
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
} as const;

const styles = StyleSheet.create({
  center: { position: "absolute", width: 0, height: 0, alignItems: "center", justifyContent: "center" },
  halo: { position: "absolute", backgroundColor: "#fff3a8" },
  ray: { position: "absolute", width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  sparkle: { color: COLORS.star, fontSize: 26, lineHeight: 30 },
  star: { position: "absolute", left: 0, top: 0, alignItems: "center", justifyContent: "center" },
  plus: { position: "absolute", bottom: "-8%", color: "#fff", fontWeight: "900", textShadowColor: COLORS.ink, textShadowRadius: 6 },
});
