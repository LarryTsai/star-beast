import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { creatureById } from "@game/features/creature-system/creatures";
import { powerOf } from "@game/features/creature-system/power";
import type { CreatureControl } from "@game/features/creature-system/useCreature";
import type { DayPart } from "@game/features/habits/dayParts";
import { chosenHabits, habitsDoneOn } from "@game/features/habits/habits";
import { pendingEvolution } from "@game/features/evolution-system/evolutionRules";
import { companionOf, companionsOf, HOME_PRINCESSES, princessProgress, type Princess } from "@game/features/princesses/princesses";
import { questStatus } from "@game/features/princesses/quests";
import { newestToys, nextToy, TOYS, waitingToys, type Toy } from "@game/features/room/toys";
import { giftProgress, starsCollected, starsCollectedToday } from "@game/features/star-collection/collection";
import { childStarsLeft, nextMilestone } from "@game/features/star-system/starRules";
import { stickerProgress } from "@game/features/stickers/stickers";
import type { Game } from "@game/features/star-system/useGame";
import type { GameSnapshot } from "@game/storage/repositories/gameRepository";
import { MagicShow, SpellTray } from "../magic/Magic";
import { EggCorner } from "../pets/EggCorner";
import { useMagic } from "../magic/useMagic";
import { motion, play, useStill } from "../motion";
import { Door } from "../princess/Door";
import { Ribbon } from "../princess/Ribbon";
import { GiftBox } from "../room/GiftBox";
import { ToyLayer } from "../room/ToyLayer";
import { StarPanels } from "../stars/StarPanels";
import { seasonOn } from "@game/features/season/seasons";
import { useSeason } from "../season/seasonArt";
import { Snowfall } from "../season/Snowfall";
import { StickerPackFigure } from "../stickers/StickerFigure";
import type { RoomItem } from "@game/shared/types/game";
import { HomeScenery, StarIcon } from "../ui/Scenery";
import { COLORS, useLayout } from "../ui/theme";
import { Button, ProgressBar, Pulse, T, useAudio } from "../ui/ui";
import { Stage } from "./Stage";
import { StarBurst } from "./StarBurst";
import { StarCounter } from "./StarCounter";

export type HomeRequest =
  | { kind: "add"; amount: number }
  | { kind: "subtract" | "enter" | "evolve" | "name" | "full" | "sticker" | "egg" | "surprise" }
  | { kind: "princess"; princess: Princess }
  | { kind: "toy"; toy: Toy };

interface Props {
  game: Game;
  creature: CreatureControl;
  dayPart: DayPart;
  onOpen(request: HomeRequest): void;
  onGo(view: "encyclopedia" | "stars" | "room" | "quest" | "habits"): void;
  onStickerBook(): void;
}

/** 首頁的貼紙包還沒選分類，封面畫星星 */
const COVER = { name: "貼紙", emoji: "⭐" };
const GIFT_HOP = motion({ 30: { y: -26, rotate: 4 }, 60: {} }, { ms: 1200, times: "infinite" });

/** 直放平板至少這麼高，才在舞台下面放面板 */
const PANELS_BELOW_MIN_HEIGHT = 1180;
/** 面板最多佔畫面高度的比例，其餘留給舞台 */
const PANELS_BELOW_SHARE = 0.28;

export function HomeScreen({ game, creature, dayPart, onOpen, onGo, onStickerBook }: Props) {
  const { snapshot, busy } = game;
  const { settings, profile } = snapshot;
  const { tablet, landscape, shortLandscape, insets, rem, height } = useLayout();
  // 直放的平板要夠高，面板才放在舞台下面；不夠高就跟手機一樣用按鈕打開，精靈才不會被擠小
  const panelsBelow = tablet && !landscape && height >= PANELS_BELOW_MIN_HEIGHT;
  const panelsShown = (tablet && landscape) || panelsBelow;
  const still = useStill();
  const audio = useAudio();
  const form = creatureById(profile.currentCreatureId);
  const collected = starsCollected(snapshot.transactions);
  const waiting = waitingToys(collected, snapshot.room);
  const packs = stickerProgress(collected, snapshot.stickers).waiting;
  const now = new Date();
  const { knocking } = princessProgress(collected, snapshot.princesses, now);
  const companion = companionOf(snapshot.princesses);
  const questWaits =
    companion !== undefined &&
    questStatus(snapshot.questDays, starsCollectedToday(snapshot.transactions, now), now).state === "ready";
  const magic = useMagic(form.attribute);
  // 節日客人的圖有了才顯示叫客人的按鈕；聖誕節還會下雪
  const holiday = useSeason()?.guest ? seasonOn(now) : undefined;
  const guestCall = settings.socialEventsEnabled ? holiday && GUEST_CALLS[holiday] : undefined;
  const [choosing, setChoosing] = useState(false);
  const left = childStarsLeft(snapshot, new Date());
  const habits = chosenHabits(settings.habits);
  const habitsDone = habitsDoneOn(snapshot.transactions, now);
  const habitsLeft = habits.filter((habit) => !habitsDone.has(habit.id)).length;
  // 左下角已經有門、禮物或貼紙時，星星蛋往上放
  const cornerTaken = knocking !== undefined || waiting.length > 0 || packs > 0 || questWaits;
  // 天黑後背景變暗；睡覺時間掛上月亮
  const dark = dayPart === "night" ? 0.62 : dayPart === "bedtime" ? 0.32 : 0;
  const starIcon = useRef<ComponentRef<typeof View>>(null);

  const header = (
    <Header onEncyclopedia={() => onGo("encyclopedia")} onParent={() => onOpen({ kind: "enter" })} />
  );
  const counter = (
    <View style={[styles.starRow, styles.glass]}>
      <StarCounter stars={snapshot.stars} size={shortLandscape ? 1.8 : 2.4} iconRef={starIcon} />
      {!panelsShown && <GiftPill snapshot={snapshot} collected={collected} onOpen={() => onGo("stars")} />}
    </View>
  );
  const frameRef = useRef<ComponentRef<typeof View>>(null);
  const stageRef = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [ground, setGround] = useState(0);
  /** 找出角色腳底在畫面上的位置，讓背景的草地對過去 */
  const place = () =>
    frameRef.current?.measureInWindow((_fx, fy) =>
      stageRef.current?.measureInWindow((_x, y, _w, h) => setGround(y + h - STAGE_FLOOR - fy)),
    );
  // 轉方向時舞台可能只是跟著外層移動，自己不會收到版面變更
  useEffect(() => void place(), [frame]);
  const stage = (
    <View ref={stageRef} style={styles.stageBox} onLayout={place}>
    <Stage
      {...creature}
      attribute={magic.look}
      // 唸咒語變成別的樣子時，用那個屬性的第一階段
      stage={magic.look === form.attribute ? form.stage : 1}
      power={powerOf(collected)}
      petName={settings.petName}
      onRename={() => onOpen({ kind: "name" })}
      // 手機的舞台只站得下小星獸和一位公主；其他公主在「我的家」
      princesses={companionsOf(snapshot.princesses, tablet ? HOME_PRINCESSES : 1)}
      backdrop={<ToyLayer items={newestToys(snapshot.room).map(onGrass)} />}
    >
      <Button kind="primary" onPress={() => onGo("room")} style={styles.homeGate}>
        我的家
      </Button>
      {holiday === "christmas" && <Snowfall />}
      {holiday === "lunarNewYear" && <Snowfall flake="🌸" />}
      {dark > 0 && (
        <T size={2.6} style={styles.moon}>
          🌙
        </T>
      )}
      <MagicShow showing={magic.showing} />
      {/* 有好習慣卡，蛋才長得大 */}
      {(habits.length > 0 || snapshot.pets.length > 0) && (
        <View style={[styles.eggCorner, { bottom: cornerTaken ? 112 : 10 }]} pointerEvents="box-none">
          <EggCorner
            snapshot={snapshot}
            size={shortLandscape ? 48 : 66}
            onHatch={() => onOpen({ kind: "egg" })}
            onTalk={creature.talk}
          />
        </View>
      )}
      {guestCall && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={guestCall.label}
          style={({ pressed }) => [styles.guestCall, pressed && { transform: [{ scale: 0.94 }] }]}
          onPress={() => {
            if (creature.callGuest()) audio.play("button");
          }}
        >
          <Animated.View style={still ? undefined : play(GIFT_HOP)}>
            <T size={2.2}>{guestCall.emoji}</T>
          </Animated.View>
        </Pressable>
      )}
      <Button
        kind="pink"
        selected={choosing}
        label="唸咒語"
        onPress={() => setChoosing((open) => !open)}
        style={styles.wand}
      >
        <T size={1.5}>🪄</T>
        <T bold size={0.85} color={COLORS.ink}>
          咒語
        </T>
      </Button>
      {choosing && (
        <SpellTray
          onCast={(spell) => {
            setChoosing(false);
            if (creature.cast(spell)) magic.begin(spell);
          }}
        />
      )}
      {knocking && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="有人在敲門，去開門"
          style={styles.giftDrop}
          onPress={() => {
            audio.play("button");
            onOpen({ kind: "princess", princess: knocking });
          }}
        >
          <Animated.View style={still ? undefined : play(GIFT_HOP)}>
            <Door size={84} />
          </Animated.View>
        </Pressable>
      )}
      {!knocking && waiting.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`打開禮物，有 ${waiting.length} 個`}
          style={styles.giftDrop}
          onPress={() => {
            audio.play("button");
            onOpen({ kind: "toy", toy: waiting[0]! });
          }}
        >
          <Animated.View style={still ? undefined : play(GIFT_HOP)}>
            <GiftBox rank={TOYS.indexOf(waiting[0]!)} state="ready" size={80} />
          </Animated.View>
          {waiting.length > 1 && (
            <View style={styles.giftCount}>
              <T bold>{waiting.length}</T>
            </View>
          )}
        </Pressable>
      )}
      {!knocking && waiting.length === 0 && packs > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`拆貼紙，有 ${packs} 包`}
          style={styles.giftDrop}
          onPress={() => {
            audio.play("button");
            onOpen({ kind: "sticker" });
          }}
        >
          <Animated.View style={still ? undefined : play(GIFT_HOP)}>
            <StickerPackFigure topic={COVER} width={58} />
          </Animated.View>
          {packs > 1 && (
            <View style={styles.giftCount}>
              <T bold>{packs}</T>
            </View>
          )}
        </Pressable>
      )}
      {!knocking && waiting.length === 0 && packs === 0 && questWaits && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="公主需要幫忙"
          style={styles.giftDrop}
          onPress={() => {
            audio.play("button");
            onGo("quest");
          }}
        >
          <Animated.View style={still ? undefined : play(GIFT_HOP)}>
            <Ribbon size={68} />
          </Animated.View>
        </Pressable>
      )}
    </Stage>
    </View>
  );
  const evolution = (
    <Evolution
      snapshot={snapshot}
      onEvolve={() => {
        creature.beginEvolution();
        onOpen({ kind: "evolve" });
      }}
    />
  );
  const actions = (
    <View style={{ gap: 10 }}>
      <Button
        kind="primary"
        silent
        size={1.5}
        disabled={busy}
        label={left > 0 ? "我好棒，加一顆星星" : "今天自己加的星星滿了，請家長再加"}
        onPress={() => {
          // 滿了也照樣送出，精靈才會說話；同時讓家長可以馬上再加，不會卡住
          void game.changeStars({ amount: 1, actor: "CHILD" });
          if (left === 0) onOpen({ kind: "full" });
        }}
        style={{ minHeight: shortLandscape ? 56 : rem * 4.6, borderRadius: 24 }}
      >
        <View style={styles.plusOne}>
          <StarIcon size={shortLandscape ? 30 : rem * 2.1} />
          <T bold size={1.5} color={COLORS.ink}>
            {left > 0 ? "我好棒 +1" : "收滿了！請家長再加"}
          </T>
        </View>
      </Button>
      <View style={styles.row}>
        {habits.length > 0 && (
          <Button
            kind={habitsLeft > 0 && (dayPart === "bedtime" || dayPart === "morning") ? "pink" : undefined}
            label={habitsLeft > 0 ? `好習慣卡，還有 ${habitsLeft} 張` : "好習慣卡，今天都做到了"}
            style={styles.habits}
            onPress={() => onGo("habits")}
          >
            {habitsLeft > 0 ? `好習慣 ${habits.length - habitsLeft}/${habits.length}` : "都做到了！"}
          </Button>
        )}
        {[2, 3].map((amount) => (
          <Button key={amount} disabled={busy} style={styles.grow} onPress={() => onOpen({ kind: "add", amount })}>
            {`+${amount}`}
          </Button>
        ))}
        <Button disabled={busy || snapshot.stars === 0} style={styles.grow} onPress={() => onOpen({ kind: "subtract" })}>
          減少
        </Button>
      </View>
    </View>
  );

  const page = {
    paddingTop: insets.top + 10,
    paddingBottom: insets.bottom + 12,
    paddingLeft: insets.left + (tablet ? 28 : 16),
    paddingRight: insets.right + (tablet ? 28 : 16),
  };
  const panels = (style: object, content: object) => (
    <ScrollView style={[styles.panels, style]} contentContainerStyle={content}>
      <StarPanels
        snapshot={snapshot}
        boxed
        onOpenToy={(toy) => onOpen({ kind: "toy", toy })}
        onOpenSticker={() => onOpen({ kind: "sticker" })}
        onStickerBook={onStickerBook}
      />
    </ScrollView>
  );

  const scenery = (
    <>
      <HomeScenery width={frame.width} height={frame.height} ground={ground} />
      {dark > 0 && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(12,16,52,${dark})` }]} />}
    </>
  );

  if (shortLandscape) {
    return (
      <Frame
        style={page}
        innerRef={frameRef}
        onSize={setFrame}
        scenery={scenery}
      >
        {header}
        <View style={styles.split}>
          <View style={styles.grow}>{stage}</View>
          <View style={[styles.grow, styles.side]}>
            {counter}
            {evolution}
            {actions}
          </View>
        </View>
        <StarBurst flight={creature.flight} target={starIcon} />
      </Frame>
    );
  }
  if (tablet && landscape) {
    return (
      <Frame
        style={page}
        innerRef={frameRef}
        onSize={setFrame}
        scenery={scenery}
      >
        {header}
        <View style={[styles.split, { gap: 28 }]}>
          <View style={{ flex: 1.35, gap: 10 }}>
            {counter}
            {stage}
            {evolution}
            {actions}
          </View>
          {panels({ flex: 1 }, { gap: 16 })}
        </View>
        <StarBurst flight={creature.flight} target={starIcon} />
      </Frame>
    );
  }
  return (
    <Frame
        style={page}
        innerRef={frameRef}
        onSize={setFrame}
        scenery={scenery}
      >
      {header}
      {counter}
      {stage}
      {evolution}
      {actions}
      {panelsBelow && panels({ maxHeight: height * PANELS_BELOW_SHARE, flexGrow: 0 }, styles.panelGrid)}
      <StarBurst flight={creature.flight} target={starIcon} />
    </Frame>
  );
}

/** 舞台底部到角色腳底的距離，和 Stage 的 floor 一致 */
const STAGE_FLOOR = 10;

/** 房間的地板從 62% 高開始，首頁的草地比較矮；地上的玩具依前後順序縮進草地裡，才不會浮在天空 */
const ROOM_FLOOR = 62;
const GRASS = 88;
const GUEST_CALLS: Record<string, { emoji: string; label: string }> = {
  christmas: { emoji: "🎅", label: "叫聖誕老公公來玩" },
  halloween: { emoji: "🧙", label: "叫小女巫來玩" },
  lunarNewYear: { emoji: "🦁", label: "叫小舞獅來玩" },
};

const onGrass = (item: RoomItem): RoomItem =>
  item.y < ROOM_FLOOR
    ? item
    : { ...item, y: GRASS + ((item.y - ROOM_FLOOR) / (100 - ROOM_FLOOR)) * (100 - GRASS) };

interface FrameProps {
  style: object;
  innerRef: RefObject<ComponentRef<typeof View> | null>;
  onSize(size: { width: number; height: number }): void;
  scenery: ReactNode;
  children: ReactNode;
}

/** 背景畫在最底層；畫面大小變了就重新對齊草地 */
const Frame = ({ style, innerRef, onSize, scenery, children }: FrameProps) => (
  <View
    ref={innerRef}
    style={[styles.home, style]}
    onLayout={({ nativeEvent: { layout } }) => onSize({ width: layout.width, height: layout.height })}
  >
    {scenery}
    {children}
  </View>
);

function Header({ onEncyclopedia, onParent }: { onEncyclopedia(): void; onParent(): void }) {
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 2500);
    return () => clearTimeout(timer);
  }, [hint]);
  return (
    <View style={[styles.header, styles.glass]}>
      <T heading size={1.35} style={styles.grow}>
        {hint ? "家長請按久一點" : "星獸樂園"}
      </T>
      <Button kind="quiet" icon="book" onPress={onEncyclopedia}>
        圖鑑
      </Button>
      <Button kind="quiet" icon="parent" onPress={() => setHint(true)} onLongPress={onParent}>
        家長
      </Button>
    </View>
  );
}

/** 隨時看得到離下一個禮物多近 */
function GiftPill({ snapshot, collected, onOpen }: { snapshot: GameSnapshot; collected: number; onOpen(): void }) {
  const { ready, next } = giftProgress(collected, snapshot.settings.gifts);
  const unopened = waitingToys(collected, snapshot.room).length;
  const stickers = stickerProgress(collected, snapshot.stickers);
  // 玩具、貼紙和真實禮物，顯示最快拿到的那個
  const remaining = Math.min(
    ...[next, nextToy(collected), stickers].map((goal) => goal?.remaining ?? Infinity),
  );
  const text =
    ready.length > 0
      ? "可以領禮物囉！"
      : unopened > 0
        ? "禮物可以打開囉！"
        : stickers.waiting > 0
          ? "貼紙可以拆囉！"
          : Number.isFinite(remaining)
            ? `再 ${remaining} 顆`
            : "我的星星";
  const lit = ready.length > 0 || unopened > 0 || stickers.waiting > 0;
  const pill = (
    <Button kind={lit ? "pink" : "plain"} onPress={onOpen} label={text} style={styles.pill}>
      <GiftBox rank={0} state="ready" size={30} />
      <T bold color={lit ? COLORS.ink : undefined}>
        {text}
      </T>
    </Button>
  );
  return lit ? <Pulse>{pill}</Pulse> : pill;
}

function Evolution({ snapshot, onEvolve }: { snapshot: GameSnapshot; onEvolve(): void }) {
  const next = nextMilestone(snapshot);
  if (pendingEvolution(snapshot.evolutions)) {
    return (
      <Pulse>
        <Button kind="pink" size={1.3} onPress={onEvolve} style={{ minHeight: 60 }}>
          我要進化！
        </Button>
      </Pulse>
    );
  }
  if (!next) {
    return (
      <View style={styles.glass}>
        <T bold center size={1.1} color={COLORS.star}>
          {`${snapshot.stars} 顆星星，更多進化敬請期待`}
        </T>
      </View>
    );
  }
  const label = `再 ${Math.max(0, next.threshold - snapshot.stars)} 顆星星就能進化`;
  return (
    <View style={[styles.glass, { gap: 6 }]}>
      <T center>{label}</T>
      <ProgressBar value={snapshot.stars} max={next.threshold} label={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  home: { flex: 1, gap: 10, backgroundColor: COLORS.night },
  grow: { flex: 1 },
  row: { flexDirection: "row", gap: 10 },
  habits: { flex: 1.3 },
  moon: { position: "absolute", top: 8, left: "44%" },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  starRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16 },
  /** 亮色背景上的字要有深色底才看得清楚 */
  glass: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "rgba(27, 31, 77, 0.62)" },
  stageBox: { flex: 1, minHeight: 0 },
  plusOne: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  pill: { flexDirection: "row", gap: 8, paddingVertical: 4, borderRadius: 24 },
  homeGate: { position: "absolute", top: 10, right: 10, borderColor: "#fff" },
  wand: { position: "absolute", right: 8, bottom: 8, minHeight: 58, paddingVertical: 2, paddingHorizontal: 10, borderRadius: 20, borderColor: "#fff" },
  giftDrop: { position: "absolute", left: 8, bottom: 8, padding: 6 },
  eggCorner: { position: "absolute", left: 10 },
  guestCall: {
    position: "absolute",
    right: 8,
    bottom: 76,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffffdd",
    borderWidth: 3,
    borderColor: "#e84a5f",
  },
  giftCount: { position: "absolute", top: 0, right: 0, minWidth: 28, alignItems: "center", paddingHorizontal: 6, borderRadius: 14, backgroundColor: "#e5386d" },
  split: { flex: 1, flexDirection: "row", gap: 20, minHeight: 0 },
  side: { justifyContent: "space-between", gap: 8 },
  panels: { borderRadius: 24 },
  panelGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
});
