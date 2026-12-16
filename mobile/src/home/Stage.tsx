import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type GestureResponderEvent } from "react-native";
import Animated, { css } from "react-native-reanimated";
import type { TouchPart } from "@game/features/creature-system/actions";
import type { Power } from "@game/features/creature-system/power";
import type { CreatureControl } from "@game/features/creature-system/useCreature";
import type { CreatureAttribute } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { CANVAS } from "../creature/Part";
import { useStroll } from "../creature/useStroll";
import { useStill } from "../motion";
import { COLORS, useLayout } from "../ui/theme";
import { T, useAudio } from "../ui/ui";
import { VisitScene } from "./VisitScene";

const HOLD_MS = 600;

type Props = Pick<CreatureControl, "behavior" | "speech" | "visit" | "touch" | "stroll"> & {
  attribute?: CreatureAttribute;
  power: Power;
  /** 還沒取名時為空字串 */
  petName: string;
  onRename(): void;
  /** 房間背景與玩具 */
  backdrop: ReactNode;
  /** 疊在精靈上面的按鈕 */
  children: ReactNode;
};

/** 觸控區比可見部位大，方便幼兒點擊；前面的優先 */
const ZONES: [TouchPart, x: number, y: number, width: number, height: number][] = [
  ["tail", 176, 104, 64, 76],
  ["feet", 54, 180, 132, 40],
  ["head", 38, 16, 164, 112],
  ["body", 38, 126, 164, 60],
];

const HEART = css.keyframes({
  "0%": { opacity: 1, transform: [{ translateY: 0 }, { scale: 0.4 }] },
  "100%": { opacity: 0, transform: [{ translateY: -60 }, { scale: 1.2 }] },
});

export function Stage({
  attribute,
  power,
  petName,
  onRename,
  backdrop,
  children,
  behavior,
  speech,
  visit,
  touch,
  stroll,
}: Props) {
  const audio = useAudio();
  const still = useStill();
  const { tablet, shortLandscape, rem } = useLayout();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pressed = useRef<TouchPart>(undefined);
  /** 每次觸碰都在手指位置冒出愛心，即使精靈正忙也有立即回饋 */
  const [heart, setHeart] = useState({ id: 0, x: 0, y: 0 });
  useEffect(() => () => clearTimeout(hold.current), []);

  // 上方留給名字、我的家與對話泡泡
  const top = shortLandscape ? 46 : rem * 5;
  const room = { width: size.width - 24, height: size.height - top - 10 };
  const fit = (max: number, ratio: number) => Math.max(0, Math.min(max, room.width, room.height * ratio));
  const ratio = CANVAS.width / CANVAS.height;
  const alone = fit(tablet ? 400 : 240, ratio);
  const together = fit(tablet ? 640 : 380, ratio * 2);

  // 身體只佔畫布中間一半多，耳朵和尾巴可以稍微出界，手機上才有空間走來走去
  const area = { reach: Math.max(0, (size.width - alone * 0.62) / 2), rise: Math.max(0, room.height * 0.13) };
  const walk = useStroll(behavior, area);

  function release() {
    clearTimeout(hold.current);
    pressed.current = undefined;
  }

  function press({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) {
    setHeart(({ id }) => ({ id: id + 1, x: locationX, y: locationY }));
    const here = walk.now();
    const width = alone * here.scale;
    const height = width / ratio;
    const floor = size.height - 10;
    const x = ((locationX - (size.width - width) / 2 - here.x) / width) * CANVAS.width;
    const y = ((locationY - (floor + here.y - height)) / height) * CANVAS.height;
    const zone = ZONES.find(([, zx, zy, w, h]) => x >= zx && x <= zx + w && y >= zy && y <= zy + h);
    // 訪客在場時不分部位，整個畫面都能摸
    const part = visit ? "body" : zone?.[0];
    if (!part) {
      // 點草地，精靈就走過去
      walk.aim(locationX - size.width / 2, locationY - floor);
      stroll();
      return;
    }
    pressed.current = part;
    clearTimeout(hold.current);
    hold.current = setTimeout(() => {
      release();
      touch("hold");
    }, HOLD_MS);
  }

  function lift() {
    const part = pressed.current;
    release();
    if (part) touch(part);
  }

  return (
    <View
      style={styles.stage}
      accessibilityLabel="精靈"
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      {backdrop}
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="box-only"
        accessible
        accessibilityRole="button"
        accessibilityLabel="摸摸精靈"
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => touch("body")}
        onStartShouldSetResponder={() => true}
        onResponderGrant={press}
        onResponderRelease={lift}
        onResponderTerminate={release}
      >
        <View style={styles.floor}>
          {visit ? (
            <VisitScene
              width={together}
              event={visit.event}
              host={{ attribute, worn: power.worn }}
              guest={{ attribute: visit.visitor.attribute }}
            />
          ) : (
            alone > 0 && (
              <Animated.View
                style={walk.style}
              >
                <Creature
                  width={alone}
                  attribute={attribute}
                  action={behavior.action}
                  run={behavior.run}
                  worn={power.worn}
                />
              </Animated.View>
            )
          )}
        </View>
        {heart.id > 0 && !still && (
          <Animated.Text
            key={heart.id}
            style={[
              styles.heart,
              { left: heart.x - 20, top: heart.y - 24 },
              { animationName: HEART, animationDuration: 800, animationTimingFunction: "ease-out", animationFillMode: "both" },
            ]}
          >
            ♥
          </Animated.Text>
        )}
      </View>

      {children}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${petName || "還沒有名字"}，第 ${power.level} 級，取名字`}
        onPress={() => {
          audio.play("button");
          onRename();
        }}
        style={({ pressed: down }) => [styles.name, down && { transform: [{ scale: 0.96 }] }]}
      >
        <T bold color={COLORS.ink}>
          {petName || "取名字"}
        </T>
        <T bold size={0.8} color={COLORS.ink}>{`第 ${power.level} 級`}</T>
      </Pressable>

      {speech.line && (
        <View
          pointerEvents="none"
          style={[
            styles.bubble,
            { top: shortLandscape ? 8 : rem * 4.2 },
            visit && { alignSelf: speech.who === "host" ? "flex-start" : "flex-end" },
            // 跟著精靈靠過去一點，又不會超出畫面
            !visit && { transform: [{ translateX: walk.x * 0.25 }] },
          ]}
        >
          <T bold live center size={shortLandscape ? 1 : 1.15} color={COLORS.ink}>
            {speech.line.text}
          </T>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  floor: { position: "absolute", left: 0, right: 0, bottom: 10, alignItems: "center" },
  heart: { position: "absolute", width: 40, textAlign: "center", fontSize: 32, lineHeight: 38, color: COLORS.pink },
  name: { position: "absolute", top: 10, left: 10, maxWidth: "42%", minHeight: 48, justifyContent: "center", paddingHorizontal: 14, paddingVertical: 5, borderRadius: 18, backgroundColor: COLORS.star },
  bubble: { position: "absolute", alignSelf: "center", maxWidth: "90%", marginHorizontal: 12, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff" },
});
