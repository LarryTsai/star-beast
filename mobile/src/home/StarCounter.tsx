import { useEffect, useState, type ComponentRef, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { useStill } from "../motion";
import { StarIcon } from "../ui/Scenery";
import { useLayout } from "../ui/theme";
import { T } from "../ui/ui";
import { ARRIVE_MS } from "./StarBurst";

interface Props {
  stars: number;
  /** 基本字級的倍數 */
  size: number;
  /** 大星星飛來的目的地 */
  iconRef: RefObject<ComponentRef<typeof View> | null>;
}

const bumpFrames = () =>
  css.keyframes({
    "0%": { transform: [{ scale: 1 }] },
    "35%": { transform: [{ scale: 1.6 }] },
    "65%": { transform: [{ scale: 0.92 }] },
    "100%": { transform: [{ scale: 1 }] },
  });
/** 兩份輪流用，連續加星星時每次都從頭跳 */
const BUMP = [bumpFrames(), bumpFrames()];

/** 加星星時等大星星飛到才把數字加上去，再跳一下；扣星星直接改 */
export function StarCounter({ stars, size, iconRef }: Props) {
  const still = useStill();
  const { rem } = useLayout();
  const [shown, setShown] = useState(stars);
  const [bumps, setBumps] = useState(0);

  useEffect(() => {
    if (stars <= shown || still) {
      setShown(stars);
      return;
    }
    const timer = setTimeout(() => {
      setShown(stars);
      setBumps((n) => n + 1);
    }, ARRIVE_MS);
    return () => clearTimeout(timer);
  }, [stars, shown, still]);

  const bump =
    bumps > 0 && !still
      ? { animationName: BUMP[bumps % 2], animationDuration: 450, animationTimingFunction: "ease-out" as const }
      : undefined;

  return (
    <View style={styles.row} accessible accessibilityLabel={`目前有 ${stars} 顆星星`} accessibilityLiveRegion="polite">
      <Animated.View ref={iconRef} style={bump}>
        <StarIcon size={rem * size * 1.25} />
      </Animated.View>
      <Animated.View style={bump}>
        <T bold size={size}>
          {shown}
        </T>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: 8 } });
