import { useEffect, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { css, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { insideRoom, toyById, type Toy } from "@game/features/room/toys";
import type { RoomItem } from "@game/shared/types/game";
import { useStill } from "../motion";
import { ToyFigure } from "./ToyFigure";

interface Props {
  items: RoomItem[];
  /** 省略時只擺著看，不能互動 */
  onTap?(toy: Toy): void;
  onMove?(toyId: string, x: number, y: number): Promise<void>;
  /** 和玩具站在同一層的精靈；zIndex 用腳底的高度百分比，前後才會正確 */
  children?: ReactNode;
}

const bounce = (y: string, scaleX: number, scaleY: number, rotate: number) => ({
  transform: [{ translateY: y as `${number}%` }, { rotate: `${rotate}deg` }, { scaleX }, { scaleY }],
});
const bounceFrames = () =>
  css.keyframes({
    "0%": bounce("0%", 1, 1, 0),
    "25%": bounce("0%", 1.12, 0.82, 0),
    "55%": bounce("-22%", 0.95, 1.08, 6),
    "85%": bounce("0%", 1.05, 0.94, 0),
    "100%": bounce("0%", 1, 1, 0),
  });
/** 兩份輪流用，連點時每次都從頭跳 */
const BOUNCE = [bounceFrames(), bounceFrames()];

/** 飄在空中的玩具，腳下不畫影子 */
const FLOATING = new Set(["balloon"]);

export function ToyLayer({ items, onTap, onMove, children }: Props) {
  const [room, setRoom] = useState({ width: 0, height: 0 });
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={onTap ? "box-none" : "none"}
      onLayout={({ nativeEvent: { layout } }) => setRoom({ width: layout.width, height: layout.height })}
    >
      {room.width > 0 &&
        items.map((item) => {
          const toy = toyById(item.toyId);
          return (
            toy && (
              <PlacedToy key={toy.id} toy={toy} item={item} room={room} onTap={onTap} onMove={onMove} />
            )
          );
        })}
      {children}
    </View>
  );
}

interface PlacedProps extends Omit<Props, "items" | "children"> {
  toy: Toy;
  item: RoomItem;
  room: { width: number; height: number };
}

/** 拖曳全程在畫面執行緒計算，手指移動時不經過遊戲程式；放開才存檔 */
function PlacedToy({ toy, item, room, onTap, onMove }: PlacedProps) {
  const still = useStill();
  const size = (toy.size / 100) * Math.min(room.width, room.height);
  const x = useSharedValue(item.x);
  const y = useSharedValue(item.y);
  const from = useSharedValue({ x: item.x, y: item.y });
  const held = useSharedValue(false);
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    x.set(item.x);
    y.set(item.y);
  }, [item.x, item.y, x, y]);

  function tap() {
    setTaps((n) => n + 1);
    onTap?.(toy);
  }
  function drop(toX: number, toY: number) {
    const place = insideRoom(toX, toY);
    void onMove?.(toy.id, place.x, place.y);
  }

  const { width, height } = room;
  const drag = Gesture.Pan()
    .minDistance(8)
    .onStart(() => {
      from.set({ x: x.get(), y: y.get() });
      held.set(true);
    })
    .onUpdate((event) => {
      // 範圍和 insideRoom 一樣，玩具不會被拖到房間外
      x.set(Math.min(95, Math.max(5, from.get().x + (event.translationX / width) * 100)));
      y.set(Math.min(100, Math.max(18, from.get().y + (event.translationY / height) * 100)));
    })
    .onEnd(() => {
      scheduleOnRN(drop, x.get(), y.get());
    })
    .onFinalize((_event, success) => {
      // 點一下也會走到這裡，只有真的拖到一半被中斷才放回原位
      if (held.get() && !success) {
        x.set(from.get().x);
        y.set(from.get().y);
      }
      held.set(false);
    });
  const gesture = Gesture.Exclusive(
    drag,
    Gesture.Tap().onEnd(() => {
      scheduleOnRN(tap);
    }),
  );

  const placed = useAnimatedStyle(() => ({
    zIndex: held.get() ? 200 : Math.round(y.get()),
    transform: [
      { translateX: (x.get() / 100) * width - size / 2 },
      { translateY: (y.get() / 100) * height - size },
      { scale: held.get() ? 1.15 : 1 },
    ],
  }));

  const figure = (
    <>
      {!FLOATING.has(toy.id) && (
        <View
          pointerEvents="none"
          style={[styles.shadow, { width: size * 0.84, height: size * 0.16, left: size * 0.08, bottom: -size * 0.05, borderRadius: size }]}
        />
      )}
      <Animated.View
        style={[
          { transformOrigin: "50% 100%" },
          taps > 0 && !still
            ? { animationName: BOUNCE[taps % 2], animationDuration: 600, animationTimingFunction: "ease-out" }
            : undefined,
        ]}
      >
        <ToyFigure toyId={toy.id} size={size} />
      </Animated.View>
    </>
  );
  if (!onTap) return <Animated.View style={[styles.toy, placed]}>{figure}</Animated.View>;
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.toy, placed]}
        hitSlop={Math.max(0, (48 - size) / 2)}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${toy.name}，可以拖動`}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={tap}
      >
        {figure}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  toy: { position: "absolute", left: 0, top: 0 },
  shadow: { position: "absolute", backgroundColor: "rgba(30, 24, 60, 0.22)" },
});
