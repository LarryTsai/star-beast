import { memo, useEffect, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { petNameOf } from "@game/features/creature-system/creatures";
import { GEAR, powerOf } from "@game/features/creature-system/power";
import { nextToy, TOYS, type Toy } from "@game/features/room/toys";
import {
  giftProgress,
  numberInChinese,
  starsCollected,
  starsCollectedToday,
} from "@game/features/star-collection/collection";
import { stickerProgress, STICKERS_FROM, stickerThing } from "@game/features/stickers/stickers";
import type { Gift, RoomItem, Sticker } from "@game/shared/types/game";
import type { GameSnapshot } from "@game/storage/repositories/gameRepository";
import { Gear } from "../creature/Gear";
import { motion, play, StillContext, useStill } from "../motion";
import { GiftBox } from "../room/GiftBox";
import { ToyFigure } from "../room/ToyFigure";
import { StickerFigure } from "../stickers/StickerFigure";
import { StarIcon } from "../ui/Scenery";
import { COLORS, useLayout } from "../ui/theme";
import { Button, ProgressBar, T, useAudio } from "../ui/ui";

/** 剩下的星星少到能數時，直接畫出空位 */
const COUNTABLE = 10;
const COUNT_STEP_MS = 1300;
/** 一百以上的數字唸得比較久，最長約 1.9 秒 */
const BIG_COUNT_STEP_MS = 2000;

interface Props {
  snapshot: GameSnapshot;
  /** 平板首頁：每塊加上底色 */
  boxed?: boolean;
  /** 點等著打開的禮物盒 */
  onOpenToy(toy: Toy): void;
  onOpenSticker(): void;
  onStickerBook(): void;
}

/** 數星星、玩具、貼紙、禮物、能力；平板首頁直接顯示，手機在獨立頁 */
export const StarPanels = memo(function StarPanels({ snapshot, boxed = false, onOpenToy, onOpenSticker, onStickerBook }: Props) {
  const collected = starsCollected(snapshot.transactions);
  const today = starsCollectedToday(snapshot.transactions, new Date());
  return (
    <>
      <Panel boxed={boxed}>
        <Counting total={collected} stars={snapshot.stars} today={today} compact={boxed} />
      </Panel>
      <Panel boxed={boxed}>
        <ToyShelf collected={collected} room={snapshot.room} onOpen={onOpenToy} />
      </Panel>
      {(collected >= STICKERS_FROM || snapshot.stickers.length > 0) && (
        <Panel boxed={boxed}>
          <Stickers collected={collected} stickers={snapshot.stickers} onOpen={onOpenSticker} onBook={onStickerBook} />
        </Panel>
      )}
      <Panel boxed={boxed}>
        <Gifts collected={collected} gifts={snapshot.settings.gifts} />
      </Panel>
      <Panel boxed={boxed}>
        <PowerSection name={petNameOf(snapshot)} collected={collected} />
      </Panel>
    </>
  );
});

function Panel({ boxed, children }: { boxed: boolean; children: ReactNode }) {
  const { landscape } = useLayout();
  return (
    <View style={[styles.section, boxed && styles.boxed, boxed && !landscape && styles.half]}>{children}</View>
  );
}

const Big = ({ children }: { children: number }) => (
  <T bold size={1.9} color={COLORS.star}>
    {children}
  </T>
);

function ToyShelf({ collected, room, onOpen }: { collected: number; room: RoomItem[]; onOpen(toy: Toy): void }) {
  const audio = useAudio();
  const still = useStill();
  const next = nextToy(collected);
  return (
    <>
      <T heading center size={1.15}>
        我的玩具
      </T>
      <T center>
        {next ? (
          <>
            再 <Big>{next.remaining}</Big> 顆，就有新的禮物盒！
          </>
        ) : (
          "禮物盒都收集到了，好厲害！"
        )}
      </T>
      <View style={styles.grid}>
        {TOYS.map((toy, rank) => {
          const opened = room.some((item) => item.toyId === toy.id);
          const waiting = !opened && toy.stars <= collected;
          return (
            <View key={toy.id} style={styles.quarter}>
              {waiting ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`打開禮物盒，${toy.stars} 顆星星的禮物`}
                  hitSlop={8}
                  onPress={() => {
                    audio.play("button");
                    onOpen(toy);
                  }}
                >
                  <Animated.View style={still ? undefined : play(GIFT_BOUNCE)}>
                    <GiftBox rank={rank} state="ready" size={60} />
                  </Animated.View>
                </Pressable>
              ) : (
                <View style={!opened && styles.shadow}>
                  <ToyFigure toyId={toy.id} size={60} />
                </View>
              )}
              <T bold center size={0.85} color={opened || waiting ? undefined : COLORS.star}>
                {opened ? toy.name : waiting ? "可以打開" : `★ ${toy.stars}`}
              </T>
            </View>
          );
        })}
      </View>
    </>
  );
}

interface StickersProps {
  collected: number;
  stickers: Sticker[];
  onOpen(): void;
  onBook(): void;
}

/** 玩具都拿完後，接著收集貼紙 */
function Stickers({ collected, stickers, onOpen, onBook }: StickersProps) {
  const { waiting, remaining } = stickerProgress(collected, stickers);
  const latest = [...stickers]
    .sort((a, b) => b.openedAt.localeCompare(a.openedAt))
    .flatMap(({ picture }) => stickerThing(picture) ?? [])
    .slice(0, 4);
  return (
    <>
      <T heading center size={1.15}>
        我的貼紙
      </T>
      <T center>
        {remaining ? (
          <>
            再 <Big>{remaining}</Big> 顆，就有一包新貼紙！
          </>
        ) : (
          "貼紙包都收集到了，好厲害！"
        )}
      </T>
      {latest.length > 0 && (
        <View style={styles.grid}>
          {latest.map((thing) => (
            <View key={thing.picture} style={styles.quarter}>
              <StickerFigure thing={thing} size={60} />
            </View>
          ))}
        </View>
      )}
      <View style={styles.countActions}>
        {waiting > 0 && <Button kind="pink" onPress={onOpen}>{`拆貼紙（${waiting} 包）`}</Button>}
        <Button kind="primary" onPress={onBook}>
          打開貼紙簿
        </Button>
      </View>
    </>
  );
}

const GIFT_BOUNCE = motion({ 40: { y: -24, rotate: -5 } }, { ms: 1200, times: "infinite" });

function Gifts({ collected, gifts: all }: { collected: number; gifts: Gift[] }) {
  const still = useStill();
  const { gifts, ready, next } = giftProgress(collected, all);
  return (
    <>
      <T heading center size={1.15}>
        爸爸媽媽的禮物
      </T>
      {ready.length > 0 && (
        <View style={styles.ready}>
          <T bold center color={COLORS.ink}>{`「${ready[0]!.name}」可以領囉！請爸爸媽媽送給你。`}</T>
        </View>
      )}
      {next && (
        <>
          <T center>
            再 <Big>{next.remaining}</Big> {`顆，就有「${next.gift.name}」！`}
          </T>
          {next.remaining <= COUNTABLE ? (
            <T center size={1.8} color={COLORS.star}>
              {"☆".repeat(next.remaining)}
            </T>
          ) : (
            <ProgressBar value={collected} max={next.gift.stars} label="下一個禮物的進度" />
          )}
        </>
      )}
      {gifts.length === 0 && <T center>請爸爸媽媽在家長模式加上禮物。</T>}
      {gifts.length > 0 && !next && ready.length === 0 && (
        <T center>禮物都收到了，好厲害！請爸爸媽媽準備新的禮物。</T>
      )}
      <View style={styles.gifts}>
        {gifts.map((gift, rank) => {
          const state = gift.givenAt ? "given" : gift.stars <= collected ? "ready" : "waiting";
          return (
            <View key={gift.id} style={styles.gift}>
              <Animated.View style={state === "ready" && !still ? play(GIFT_BOUNCE) : undefined}>
                <GiftBox rank={rank} state={state} size={44 + Math.min(rank, 5) * 12} />
              </Animated.View>
              <T bold size={1.1} color={COLORS.star}>{`★ ${gift.stars}`}</T>
              <T center>{gift.name}</T>
              {state !== "waiting" && <T bold>{state === "given" ? "收到了" : "可以領"}</T>}
            </View>
          );
        })}
      </View>
    </>
  );
}

/** 精靈的等級與裝備；十格力量條可以跟著數 */
function PowerSection({ name, collected }: { name: string; collected: number }) {
  const { level, filled, needed, worn, nextGear, nextGrade } = powerOf(collected);
  return (
    <>
      <T heading center size={1.15}>{`${name}變強變帥`}</T>
      <T center>
        第 <Big>{level}</Big> {`級，再 ${needed - filled} 顆升級！`}
      </T>
      <View style={styles.cells} accessible accessibilityLabel={`力量 ${filled}，滿格 ${needed}`}>
        {Array.from({ length: needed }, (_, i) => (
          <View key={i} style={[styles.cell, i < filled && styles.cellOn]} />
        ))}
      </View>
      <T center>
        {nextGear
          ? `再 ${nextGear.remaining} 顆，就有「${nextGear.gear.name}」！`
          : nextGrade
            ? `再 ${nextGrade.remaining} 顆，裝備會變得更厲害！`
            : "裝備升到最高級了，超級帥！"}
      </T>
      <View style={styles.grid}>
        {GEAR.map((gear) => {
          const owned = worn.includes(gear.id);
          return (
            <View key={gear.id} style={styles.quarter}>
              <View style={[styles.gear, !owned && styles.shadow]}>
                <StillContext.Provider value>
                  <Gear worn={[gear.id]} />
                </StillContext.Provider>
              </View>
              <T bold center size={0.85}>
                {gear.name}
              </T>
              <T bold center size={0.85} color={COLORS.star}>
                {owned ? "穿上了" : `★ ${gear.stars}`}
              </T>
            </View>
          );
        })}
      </View>
    </>
  );
}

const POP = css.keyframes({
  "0%": { transform: [{ scale: 1 }, { rotate: "0deg" }] },
  "40%": { transform: [{ scale: 1.6 }, { rotate: "12deg" }] },
  "100%": { transform: [{ scale: 1 }, { rotate: "0deg" }] },
});

/** 十顆一排；點星星或按按鈕，一邊亮起來一邊唸數字 */
function Counting({ total, stars, today, compact }: { total: number; stars: number; today: number; compact: boolean }) {
  const audio = useAudio();
  // 滿一百顆收成一顆大星星，剩下的 1–100 顆攤開來數
  const hundreds = Math.floor(Math.max(total - 1, 0) / 100);
  const base = hundreds * 100;
  const loose = total - base;
  const [count, setCount] = useState<number>();
  const [step, setStep] = useState<1 | 10>();

  const sayUpTo = (n: number) => {
    setCount(n);
    const value = base + n;
    audio.speak({ id: `number-${value}`, text: numberInChinese(value) }, true);
  };

  useEffect(() => {
    if (!step) return;
    const done = count ?? 0;
    if (done >= loose) {
      setStep(undefined);
      return;
    }
    const timer = setTimeout(
      // 十個十個數到最後不滿十顆時，改成一個一個數完
      () => sayUpTo(done + step <= loose ? done + step : done + 1),
      done === 0 ? 200 : base + done > 100 ? BIG_COUNT_STEP_MS : COUNT_STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [step, count, loose, base]);
  useEffect(() => () => audio.hush(), [audio]);

  const start = (by: 1 | 10) => {
    audio.hush();
    setCount(undefined);
    setStep(by);
  };
  const shown = count === undefined ? (step ? 0 : total) : base + count;

  return (
    <>
      <T bold center size={1.15} color={COLORS.muted}>
        {count === undefined && !step ? "一共收集了" : "數到"}
      </T>
      <View style={styles.number}>
        <T bold size={compact ? 3.6 : 4.8} color={COLORS.star}>
          {shown}
        </T>
        <T bold live size={1.7}>
          {numberInChinese(shown)}
        </T>
      </View>
      {stars !== total && count === undefined && !step && (
        <T bold center size={1.15}>
          現在有 <T bold size={1.15} color={COLORS.star}>{stars}</T> 顆星星
        </T>
      )}
      <T center>{today > 0 ? `今天收集了 ${today} 顆，好棒！` : "今天還沒有收集星星，加油！"}</T>

      {hundreds > 0 && (
        <View style={styles.hundreds} accessible accessibilityLabel={`${hundreds} 顆大星星，每顆代表一百`}>
          {Array.from({ length: hundreds }, (_, i) => (
            <View key={i} style={styles.hundred}>
              <T size={4.6} color={COLORS.star} style={styles.hundredStar}>
                ★
              </T>
              <T bold size={0.85} color={COLORS.ink} style={styles.hundredText}>
                100
              </T>
            </View>
          ))}
        </View>
      )}
      {loose > 0 && (
        <View style={styles.stars}>
          {Array.from({ length: loose }, (_, i) => {
            const n = i + 1;
            return (
              <CountStar
                key={n}
                value={base + n}
                lit={count === undefined ? !step : n <= count}
                now={n === count}
                compact={compact}
                onPress={() => {
                  setStep(undefined);
                  sayUpTo(n);
                }}
              />
            );
          })}
        </View>
      )}
      {loose > 0 && (
        <View style={styles.countActions}>
          {step ? (
            <Button onPress={() => setStep(undefined)}>停下來</Button>
          ) : (
            <>
              <Button kind="primary" onPress={() => start(1)}>
                一個一個數
              </Button>
              {loose >= 20 && <Button onPress={() => start(10)}>十個十個數</Button>}
            </>
          )}
        </View>
      )}
    </>
  );
}

interface CountStarProps {
  value: number;
  lit: boolean;
  now: boolean;
  compact: boolean;
  onPress(): void;
}

/** 一次最多一百顆，只有亮暗改變的才重畫 */
const CountStar = memo(
  function CountStar({ value, lit, now, compact, onPress }: CountStarProps) {
    const still = useStill();
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`第 ${value} 顆星星`}
        style={[styles.star, { minHeight: compact ? 30 : 40 }]}
      >
        <Animated.View
          style={
            now && !still
              ? { animationName: POP, animationDuration: 500, animationTimingFunction: "ease-out" }
              : undefined
          }
        >
          <StarIcon size={compact ? 26 : 32} dim={!lit} />
        </Animated.View>
      </Pressable>
    );
  },
  (a, b) => a.value === b.value && a.lit === b.lit && a.now === b.now && a.compact === b.compact,
);

const styles = StyleSheet.create({
  section: { gap: 12 },
  boxed: { padding: 18, borderRadius: 24, backgroundColor: COLORS.panel },
  half: { width: "48.8%", flexGrow: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 14 },
  quarter: { width: "25%", alignItems: "center", justifyContent: "flex-end", gap: 2 },
  shadow: { opacity: 0.4, filter: [{ brightness: 0 }] },
  ready: { padding: 12, borderRadius: 16, backgroundColor: COLORS.pink },
  gifts: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end", gap: 14 },
  gift: { maxWidth: 132, alignItems: "center", gap: 2 },
  cells: { flexDirection: "row", gap: 5 },
  cell: { flex: 1, height: 24, borderRadius: 7, borderWidth: 2, borderColor: COLORS.line, backgroundColor: COLORS.nightDeep },
  cellOn: { borderColor: COLORS.pink, backgroundColor: COLORS.pink },
  gear: { width: "86%", maxWidth: 100, aspectRatio: 240 / 220 },
  number: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 16 },
  hundreds: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  hundred: { alignItems: "center", justifyContent: "center" },
  hundredStar: { includeFontPadding: false },
  hundredText: { position: "absolute" },
  stars: { flexDirection: "row", flexWrap: "wrap", paddingVertical: 10, paddingHorizontal: 6, borderRadius: 20, backgroundColor: COLORS.nightDeep },
  star: { width: "10%", alignItems: "center", justifyContent: "center" },
  countActions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 },
});
