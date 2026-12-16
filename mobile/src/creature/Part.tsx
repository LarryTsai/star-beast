import { memo, type ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import Svg from "react-native-svg";
import { play, useStill, type Motion } from "../motion";

/** 角色畫布大小；所有部位的座標都以它為準 */
export const CANVAS = { width: 240, height: 220 };

export type Box = [x: number, y: number, width: number, height: number];

const percentX = (value: number) => `${(value / CANVAS.width) * 100}%` as const;
const percentY = (value: number) => `${(value / CANVAS.height) * 100}%` as const;

export const placeAt = ([x, y, width, height]: Box): ViewStyle => ({
  position: "absolute",
  left: percentX(x),
  top: percentY(y),
  width: percentX(width),
  height: percentY(height),
});

interface JointProps {
  /** 旋轉與縮放的軸心 */
  pivot: [number, number];
  move?: Motion;
  run?: number;
  /** 串門子時動作一直重複 */
  repeat?: { delayMs: number };
  children: ReactNode;
}

/** 可以活動的一層；大小永遠等於整張畫布，所以位移和軸心都能用百分比表示 */
export function Joint({ pivot: [x, y], move, run, repeat, children }: JointProps) {
  const still = useStill();
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { transformOrigin: `${percentX(x)} ${percentY(y)}` },
        still ? undefined : play(move, run, repeat),
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** 一塊向量圖；只畫自己的範圍，畫好後由畫面執行緒移動，不會每格重畫 */
export const Drawing = memo(function Drawing({ box, children }: { box: Box; children: ReactNode }) {
  return (
    <View style={placeAt(box)}>
      <Svg width="100%" height="100%" viewBox={box.join(" ")}>
        {children}
      </Svg>
    </View>
  );
});
