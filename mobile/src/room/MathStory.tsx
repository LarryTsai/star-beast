import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import type { MathStory } from "@game/features/vocabulary/mathGame";
import { useStill } from "../motion";

/** 先讓孩子看一開始有幾個，再演跑進來或離開 */
const WAIT_MS = 1100;
const MOVE_MS = 900;
/** 一個接一個動，比較好數 */
const NEXT_MS = 280;
const PER_ROW = 5;

type Role = "stay" | "come" | "go";

/** 加減法的題目：一排東西，有幾個跑進來或離開；點一下再演一次 */
export function MathStoryView({ story, width, height }: { story: MathStory; width: number; height: number }) {
  const [run, setRun] = useState(0);
  const total = story.move === "add" ? story.start + story.change : story.start;
  const rows = Math.ceil(total / PER_ROW);
  const size = Math.floor(Math.min((width - 24) / (PER_ROW + 0.6), (height - 16) / (rows + 0.25)));
  const roles: Role[] = Array.from({ length: total }, (_, i) =>
    story.move === "add" ? (i < story.start ? "stay" : "come") : i < story.start - story.change ? "stay" : "go",
  );
  let moving = 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="再看一次"
      onPress={() => setRun((r) => r + 1)}
      style={[styles.panel, { width, height }]}
    >
      <View style={[styles.items, { width: size * PER_ROW }]}>
        {roles.map((role, i) => (
          <Item
            key={`${run}-${i}`}
            emoji={story.emoji}
            size={size}
            role={role}
            leave={story.leave}
            delay={WAIT_MS + (role === "stay" ? 0 : moving++) * NEXT_MS}
          />
        ))}
      </View>
    </Pressable>
  );
}

interface ItemProps {
  emoji: string;
  size: number;
  role: Role;
  leave: MathStory["leave"];
  delay: number;
}

function Item({ emoji, size, role, leave, delay }: ItemProps) {
  const still = useStill();
  // 0 是一開始，1 是演完
  const done = useSharedValue(role === "stay" || still ? 1 : 0);
  useEffect(() => {
    if (role === "stay" || still) return;
    done.set(withDelay(delay, withTiming(1, { duration: MOVE_MS, easing: Easing.inOut(Easing.quad) })));
  }, [role, still, delay, done]);
  const moved = useAnimatedStyle(() => {
    const t = done.get();
    if (role === "come") return { opacity: t, transform: [{ translateX: (1 - t) * size * 4 }, { scale: 1 }] };
    if (role === "stay") return { opacity: 1, transform: [{ translateX: 0 }, { scale: 1 }] };
    if (leave === "fly") return { opacity: 1 - t, transform: [{ translateX: t * size * 0.5 }, { translateY: -t * size * 2.5 }] };
    if (leave === "swim") return { opacity: 1 - t, transform: [{ translateX: t * size * 4 }, { scale: 1 }] };
    // 被吃掉：一口一口變小
    return { opacity: 1 - t * t, transform: [{ translateX: 0 }, { scale: 1 - t }] };
  });
  return (
    <View style={{ width: size, height: size }}>
      {role === "go" && (
        // 離開後留下淡淡的影子，看得出少了幾個
        <Text allowFontScaling={false} style={[styles.emoji, styles.ghost, { fontSize: size * 0.72, lineHeight: size }]}>
          {emoji}
        </Text>
      )}
      <Animated.View style={[StyleSheet.absoluteFill, moved]}>
        <Text allowFontScaling={false} style={[styles.emoji, { fontSize: size * 0.72, lineHeight: size }]}>
          {emoji}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { alignSelf: "center", alignItems: "center", justifyContent: "center", marginTop: 10, borderRadius: 24, borderWidth: 4, borderColor: "#fff", backgroundColor: "rgba(255, 253, 244, 0.92)", overflow: "hidden" },
  items: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  emoji: { textAlign: "center" },
  ghost: { position: "absolute", left: 0, right: 0, opacity: 0.15 },
});
