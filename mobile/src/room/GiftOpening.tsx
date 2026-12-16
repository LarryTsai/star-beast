import { memo, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { G, Path, Svg } from "react-native-svg";
import { TOYS, type Toy } from "@game/features/room/toys";
import { numberInChinese } from "@game/features/star-collection/collection";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { motion, play, useStill } from "../motion";
import { Ceremony } from "../ui/Ceremony";
import { COLORS, useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";
import { GiftBox } from "./GiftBox";
import { ToyFigure } from "./ToyFigure";

interface Props {
  toy: Toy;
  /** 先存好再揭曉；回傳是否成功 */
  onOpen(toyId: string): Promise<boolean>;
  onClose(opened: boolean): void;
  /** 還有其他禮物盒等著打開 */
  next?: Toy;
  onNext(toy: Toy): void;
}

/** 數到三打開，順便練習數數 */
const TAPS = 3;
/** 打開時先唸咒語，唸完再說出玩具名稱 */
const SPELL_MS = 2600;

const INVITE = motion({ 30: { y: -26, rotate: 4 }, 60: {} }, { ms: 1200, times: "infinite" });
const SHAKE = motion(
  { 20: { rotate: -10, scale: 1.08 }, 45: { rotate: 9, scale: 1.1 }, 70: { rotate: -6 } },
  { ms: 500 },
);
const POP = css.keyframes({
  "0%": { transform: [{ scale: 0.1 }, { rotate: "-30deg" }] },
  "65%": { transform: [{ scale: 1.15 }, { rotate: "6deg" }] },
  "100%": { transform: [{ scale: 1 }, { rotate: "0deg" }] },
});
const SPIN = motion({ 0: { rotate: 0 }, 100: { rotate: 360 } }, { ms: 14_000, times: "infinite", curve: "linear" });

export function GiftOpening({ toy: waiting, onOpen, onClose, next, onNext }: Props) {
  const audio = useAudio();
  // 開禮物期間播開禮物音樂；揭曉音效響起時音樂會自動壓低
  useEffect(() => audio.music("gift"), [audio]);
  const still = useStill();
  const { width, height } = useLayout();
  // 打開後這個玩具就不在等待清單裡，畫面仍要顯示它
  const [toy] = useState(waiting);
  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState<"closed" | "saving" | "open">("closed");
  const [failed, setFailed] = useState(false);
  const nameTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(nameTimer.current), []);
  const size = Math.min(width * 0.6, height * 0.36, 320);

  async function knock() {
    if (phase !== "closed") return;
    const count = Math.min(taps + 1, TAPS);
    setTaps(count);
    audio.play("tap");
    audio.speak({ id: `number-${count}`, text: numberInChinese(count) }, true);
    if (count < TAPS) return;
    setPhase("saving");
    const saved = await onOpen(toy.id);
    setFailed(!saved);
    if (!saved) {
      setTaps(0);
      setPhase("closed");
      return;
    }
    setPhase("open");
    audio.play("evolved");
    audio.speak(pickLine("giftSpell"), true);
    nameTimer.current = setTimeout(() => audio.speak({ id: `toy-${toy.id}`, text: toy.name }, true), SPELL_MS);
  }

  return (
    <Ceremony onBack={() => phase !== "saving" && onClose(phase === "open")}>
      {phase === "open" ? (
        <>
          <T heading live center size={1.8}>{`哇！是${toy.name}！`}</T>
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
              <ToyFigure toyId={toy.id} size={size} />
            </Animated.View>
          </View>
          <Button kind="primary" size={1.4} onPress={() => onClose(true)} style={styles.confirm}>
            放到我家
          </Button>
          {next && (
            <Button kind="pink" size={1.2} onPress={() => onNext(next)} style={styles.confirm}>
              再開下一個禮物！
            </Button>
          )}
        </>
      ) : (
        <>
          <T heading center size={1.8}>
            數到三，打開禮物！
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="敲一下禮物" onPress={() => void knock()}>
            <Animated.View style={still ? undefined : play(taps > 0 ? SHAKE : INVITE, taps)}>
              <GiftBox rank={TOYS.indexOf(toy)} state="ready" size={size} />
            </Animated.View>
          </Pressable>
          <T bold live center size={2.6} color={COLORS.star}>
            {failed && taps === 0 ? "再試一次！" : taps > 0 ? String(taps) : "點一點"}
          </T>
          <Button kind="quiet" disabled={phase === "saving"} onPress={() => onClose(false)}>
            等一下再開
          </Button>
        </>
      )}
    </Ceremony>
  );
}

const WEDGES = 12;

/** 玩具後面慢慢旋轉的光芒 */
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
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
});
