import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { CloudState, CloudSync } from "@game/cloud/cloudSync";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { creatureById, petNameOf } from "@game/features/creature-system/creatures";
import { starsCollected } from "@game/features/star-collection/collection";
import { childStarsLeft, findUndoable, nextMilestone, reversedIds } from "@game/features/star-system/starRules";
import type { Game } from "@game/features/star-system/useGame";
import { BEDTIME_SOON_MINUTES, clockText } from "@game/features/habits/dayParts";
import { HABIT_LIMIT, HABITS } from "@game/features/habits/habits";
import { EGG_DAYS } from "@game/features/pets/pets";
import {
  AWAKE_AT_LEAST,
  CLOCK_STEP,
  NUMBER_HIGHEST,
  NUMBER_LOWEST,
  NUMBER_SPAN,
} from "@game/shared/constants/defaults";
import type { DayClock, Gift, NumberRange, StarTransaction } from "@game/shared/types/game";
import { HAS_SEASON_ART } from "../season/seasonArt";
import { MAX_DAILY_LIMIT } from "../home/HomeDialogs";
import type { IconName } from "../ui/Scenery";
import { COLORS } from "../ui/theme";
import { Button, Dialog, DialogActions, Field, Page, ProgressBar, T, TabBody, Tabs, useAudio } from "../ui/ui";
import { AccountSection } from "./AccountSection";
import { NameField, Row, Section, Stepper, Toggle } from "./controls";
import { ContentSection } from "./ContentSection";
import { CrashSection } from "./CrashSection";
import { DataSection } from "./DataSection";
import { timeOf } from "./timeOf";
import { UpdateSection } from "./UpdateSection";

interface Props {
  game: Game;
  cloud: CloudSync;
  cloudState: CloudState;
  onExit(): void;
  onTheater(): void;
}

const TABS = [
  ["stars", "星星"],
  ["gifts", "禮物"],
  ["sound", "聲音"],
  ["creature", "精靈"],
  ["content", "內容"],
  ["history", "紀錄"],
  ["account", "帳號"],
  ["data", "資料"],
] as const;
type Tab = (typeof TABS)[number][0];

export function ParentScreen({ game, cloud, cloudState, onExit, onTheater }: Props) {
  const [tab, setTab] = useState<Tab>("stars");
  const linked = cloudState.account !== undefined;
  const pages: Record<Tab, () => ReactNode> = {
    stars: () => (
      <>
        <AdjustStars game={game} />
        <HabitSettings game={game} />
        <RuleSettings game={game} />
      </>
    ),
    gifts: () => <GiftSettings game={game} />,
    sound: () => <ExperienceSettings game={game} />,
    creature: () => (
      <>
        <CreatureSection game={game} />
        <LifeSettings game={game} />
        <DayClockSettings game={game} />
        <NumberRangeSettings game={game} />
        <Section title="動作劇場">
          <T color={COLORS.muted}>所有動作、咒語、變身、音效和配樂都能按來看看，不會改變遊戲進度。</T>
          <Button kind="primary" onPress={onTheater}>
            打開動作劇場
          </Button>
        </Section>
      </>
    ),
    content: () => <ContentSection snapshot={game.snapshot} />,
    history: () => <History game={game} />,
    account: () => <AccountSection cloud={cloud} state={cloudState} local={game.snapshot} />,
    data: () => (
      <>
        <DataSection game={game} linked={linked} />
        <UpdateSection />
        <CrashSection />
      </>
    ),
  };
  return (
    <Page fixed title="家長模式" onExit={onExit}>
      <Tabs<Tab> tabs={TABS} value={tab} onChange={setTab} />
      <TabBody key={tab}>{pages[tab]()}</TabBody>
    </Page>
  );
}

function AdjustStars({ game }: { game: Game }) {
  const { snapshot, busy } = game;
  const [reason, setReason] = useState("");
  const [deduction, setDeduction] = useState<number>();

  function change(amount: number) {
    setReason("");
    void game.changeStars({ amount, actor: "PARENT", reason });
  }

  return (
    <Section title="調整星星">
      <T bold live size={1.5}>{`目前 ${snapshot.stars} 顆`}</T>
      <T>原因（選填）</T>
      <Field
        accessibilityLabel="原因"
        value={reason}
        maxLength={40}
        placeholder="例如：自己收好玩具"
        onChangeText={setReason}
      />
      <Row>
        {[1, 2, 3].map((n) => (
          <Button key={n} kind="primary" disabled={busy} onPress={() => change(n)} style={styles.grow}>
            {`+${n}`}
          </Button>
        ))}
        {[1, 2].map((n) => (
          <Button key={-n} disabled={busy || snapshot.stars === 0} onPress={() => setDeduction(n)} style={styles.grow}>
            {`−${n}`}
          </Button>
        ))}
      </Row>
      {deduction !== undefined && (
        <Dialog title="確認減少星星" onCancel={() => setDeduction(undefined)}>
          <T>{`現在 ${snapshot.stars} 顆，減少後剩 ${Math.max(0, snapshot.stars - deduction)} 顆。`}</T>
          <DialogActions>
            <Button onPress={() => setDeduction(undefined)} style={styles.grow}>
              取消
            </Button>
            <Button
              kind="primary"
              style={styles.grow}
              onPress={() => {
                setDeduction(undefined);
                change(-deduction);
              }}
            >
              {`減少 ${Math.min(deduction, snapshot.stars)} 顆`}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Section>
  );
}

const GIFT_STARS = { min: 5, max: 1000, step: 5 };
const MAX_GIFTS = 12;

function GiftSettings({ game }: { game: Game }) {
  const [openId, setOpenId] = useState<string>();
  const { gifts } = game.snapshot.settings;
  const collected = starsCollected(game.snapshot.transactions);
  const save = (next: Gift[]) => void game.updateSettings({ gifts: next });
  const change = (id: string, patch: Partial<Gift>) =>
    save(gifts.map((g) => (g.id === id ? { ...g, ...patch } : g)));

  function add() {
    const most = Math.max(0, ...gifts.map((g) => g.stars));
    const stars = Math.min(GIFT_STARS.max, most + 50);
    const id = crypto.randomUUID();
    save([...gifts, { id, name: "新的禮物", stars }]);
    setOpenId(id);
  }

  const gift = gifts.find((g) => g.id === openId) ?? gifts.find((g) => !g.givenAt) ?? gifts[0];
  const missing = gift ? gift.stars - collected : 0;
  return (
    <Section
      title="爸爸媽媽的禮物"
      action={
        <Button disabled={game.busy || gifts.length >= MAX_GIFTS} onPress={add}>
          新增
        </Button>
      }
    >
      <T size={0.9} color={COLORS.muted}>
        {`你要送給孩子的真實禮物。已收集 ${collected} 顆，送出禮物不會扣星星。`}
      </T>
      <Row>
        {gifts.map((g) => (
          <Button key={g.id} selected={g.id === gift?.id} onPress={() => setOpenId(g.id)} label={`${g.name}，${g.stars} 顆`}>
            {`${g.givenAt ? "✓" : g.stars <= collected ? "🎁" : "★"} ${g.stars}`}
          </Button>
        ))}
      </Row>
      {gift && (
        <View key={gift.id} style={styles.card}>
          <NameField label="禮物名稱" value={gift.name} onCommit={(name) => change(gift.id, { name })} />
          <Stepper
            label="需要的星星"
            note={gift.givenAt ? "已送出" : missing > 0 ? `還差 ${missing} 顆` : "已達標，等你送出"}
            value={gift.stars}
            {...GIFT_STARS}
            disabled={game.busy || gift.givenAt !== undefined}
            onChange={(stars) => change(gift.id, { stars })}
          />
          <Row>
            {gift.givenAt ? (
              <Button disabled={game.busy} style={styles.grow} onPress={() => change(gift.id, { givenAt: undefined })}>
                改為未送出
              </Button>
            ) : (
              <Button
                kind="primary"
                style={styles.grow}
                disabled={game.busy || missing > 0}
                onPress={() => change(gift.id, { givenAt: new Date().toISOString() })}
              >
                標為已送出
              </Button>
            )}
            <Button
              label={`刪除「${gift.name}」`}
              disabled={game.busy}
              onPress={() => save(gifts.filter((g) => g.id !== gift.id))}
            >
              刪除
            </Button>
          </Row>
        </View>
      )}
    </Section>
  );
}

const THRESHOLD = { min: 5, max: 200, step: 5 };

function RuleSettings({ game }: { game: Game }) {
  const { snapshot } = game;
  const { settings } = snapshot;
  const next = nextMilestone(snapshot);
  return (
    <Section title="遊戲規則">
      <Stepper
        label="孩子每日加星上限"
        note={`今天還能自己加 ${childStarsLeft(snapshot, new Date())} 顆`}
        value={settings.childDailyStarLimit}
        min={0}
        max={MAX_DAILY_LIMIT}
        step={1}
        disabled={game.busy}
        onChange={(childDailyStarLimit) => void game.updateSettings({ childDailyStarLimit })}
      />
      {next ? (
        <Stepper
          label={`第 ${next.stage} 次進化需要`}
          note={
            next.threshold - THRESHOLD.step <= snapshot.stars
              ? "再調低就會馬上達到進化門檻"
              : `目前 ${snapshot.stars} 顆`
          }
          value={next.threshold}
          {...THRESHOLD}
          disabled={game.busy}
          onChange={(value) =>
            void game.updateSettings({
              evolutionThresholds: { ...settings.evolutionThresholds, [next.stage]: value },
            })
          }
        />
      ) : (
        <T>所有進化都已達標，門檻不用再調整。</T>
      )}
    </Section>
  );
}

function CreatureSection({ game }: { game: Game }) {
  const { snapshot, busy } = game;
  const [resetting, setResetting] = useState(false);
  const form = creatureById(snapshot.profile.currentCreatureId);
  const name = petNameOf(snapshot);
  return (
    <Section
      title={`精靈：${name}${name === form.name ? "" : `（${form.name}）`}`}
      action={
        <Button disabled={busy || form.stage === 0} onPress={() => setResetting(true)}>
          重新選擇進化
        </Button>
      }
    >
      {resetting && (
        <Dialog title="重新選擇進化？" onCancel={() => setResetting(false)}>
          <T>{`${name}會先變回上一個型態，孩子可以重新選擇。星星不變，已解鎖的型態也會保留。`}</T>
          <DialogActions>
            <Button onPress={() => setResetting(false)} style={styles.grow}>
              取消
            </Button>
            <Button
              kind="primary"
              style={styles.grow}
              onPress={() => {
                setResetting(false);
                void game.resetEvolution();
              }}
            >
              重新選擇
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Section>
  );
}

interface VolumeRowProps {
  label: string;
  icon?: IconName;
  on: boolean;
  /** 0–1 */
  volume: number;
  disabled: boolean;
  onToggle(on: boolean): void;
  onVolume(volume: number): void;
}

/** 開關和音量放在同一列 */
function VolumeRow({ label, icon, on, volume, disabled, onToggle, onVolume }: VolumeRowProps) {
  const percent = Math.round(volume * 100);
  const change = (by: number) => onVolume(Math.min(100, Math.max(0, percent + by)) / 100);
  return (
    <View style={styles.sound}>
      <Toggle label={label} icon={icon} checked={on} onChange={onToggle} />
      <View style={styles.volume}>
        <Button label={`${label}：小聲一點`} disabled={disabled || !on || percent <= 0} onPress={() => change(-10)}>
          −
        </Button>
        <View style={styles.grow}>
          <ProgressBar value={on ? percent : 0} max={100} label={`${label}音量`} />
        </View>
        <T bold center style={styles.percent}>{`${percent}%`}</T>
        <Button label={`${label}：大聲一點`} disabled={disabled || !on || percent >= 100} onPress={() => change(10)}>
          +
        </Button>
      </View>
    </View>
  );
}

function ExperienceSettings({ game }: { game: Game }) {
  const audio = useAudio();
  const { settings } = game.snapshot;
  const update = (patch: Parameters<Game["updateSettings"]>[0]) => void game.updateSettings(patch);
  return (
    <Section title="聲音">
      <VolumeRow
        label="音效"
        icon={settings.soundEnabled ? "soundOn" : "soundOff"}
        on={settings.soundEnabled}
        volume={settings.soundVolume}
        disabled={game.busy}
        onToggle={(soundEnabled) => update({ soundEnabled })}
        onVolume={(soundVolume) => {
          audio.configure({ ...settings, soundVolume });
          audio.play("addStar");
          update({ soundVolume });
        }}
      />
      <VolumeRow
        label="語音"
        on={settings.voiceEnabled}
        volume={settings.voiceVolume}
        disabled={game.busy}
        onToggle={(voiceEnabled) => update({ voiceEnabled })}
        onVolume={(voiceVolume) => {
          audio.configure({ ...settings, voiceVolume });
          audio.speak(pickLine("greeting"), true);
          update({ voiceVolume });
        }}
      />
      <VolumeRow
        label="背景音樂"
        on={settings.musicEnabled}
        volume={settings.musicVolume}
        disabled={game.busy}
        onToggle={(musicEnabled) => update({ musicEnabled })}
        onVolume={(musicVolume) => {
          audio.configure({ ...settings, musicVolume });
          update({ musicVolume });
        }}
      />
      <T size={0.9} color={COLORS.muted}>
        手機開震動或靜音時遊戲仍有聲音，大小由手機的媒體音量控制。
      </T>
    </Section>
  );
}

function LifeSettings({ game }: { game: Game }) {
  const { settings } = game.snapshot;
  const update = (patch: Parameters<Game["updateSettings"]>[0]) => void game.updateSettings(patch);
  return (
    <View>
      <Toggle
        label="其他精靈會來串門子"
        checked={settings.socialEventsEnabled}
        onChange={(socialEventsEnabled) => update({ socialEventsEnabled })}
      />
      {HAS_SEASON_ART && (
        <Toggle
          label="節日時換上節日裝扮"
          checked={settings.seasonsEnabled}
          onChange={(seasonsEnabled) => update({ seasonsEnabled })}
        />
      )}
      <Toggle
        label="減少動畫（精靈不會走動）"
        checked={settings.reducedMotion}
        onChange={(reducedMotion) => update({ reducedMotion })}
      />
    </View>
  );
}

/** 首頁「好習慣」裡的卡片；孩子做到後點卡片，家長確認就加一顆星星，每張卡一天一次 */
function HabitSettings({ game }: { game: Game }) {
  const chosen = game.snapshot.settings.habits;
  const full = chosen.length >= HABIT_LIMIT;
  const toggle = (id: string) =>
    void game.updateSettings({ habits: chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id] });
  return (
    <Section title="好習慣卡">
      <T color={COLORS.muted}>
        {`選孩子正在練習的事，最多 ${HABIT_LIMIT} 張。孩子做到後在首頁點「好習慣」，家長確認就加 1 顆星星，每張卡一天一次。`}
      </T>
      <T color={COLORS.muted}>
        {`星星蛋：一天做到至少一張卡，首頁的蛋就長大一天；滿 ${EGG_DAYS} 天後孩子敲三下，會孵出一隻小寵物住進家裡。沒做的日子蛋只是停著，不會倒退。目前孵出 ${game.snapshot.pets.length} 隻。`}
      </T>
      <Row>
        {HABITS.map((habit) => {
          const on = chosen.includes(habit.id);
          return (
            <Button
              key={habit.id}
              selected={on}
              disabled={game.busy || (!on && full)}
              onPress={() => toggle(habit.id)}
            >
              {`${habit.emoji} ${habit.name}`}
            </Button>
          );
        })}
      </Row>
    </Section>
  );
}

/** 小星獸跟著孩子的作息：睡前半小時開始想睡，睡覺時間到了就睡著 */
function DayClockSettings({ game }: { game: Game }) {
  const { wake, sleep } = game.snapshot.settings.dayClock;
  const update = (dayClock: DayClock) => void game.updateSettings({ dayClock });
  return (
    <Section title="小星獸的一天">
      <T color={COLORS.muted}>
        {`早上說早安；睡前 ${BEDTIME_SOON_MINUTES} 分鐘開始打哈欠、提醒刷牙；睡覺時間到了就睡著，不會有朋友來玩。`}
      </T>
      <Stepper
        label="起床"
        value={wake}
        min={4 * 60}
        max={sleep - AWAKE_AT_LEAST}
        step={CLOCK_STEP}
        disabled={game.busy}
        format={clockText}
        onChange={(value) => update({ wake: value, sleep })}
      />
      <Stepper
        label="睡覺"
        value={sleep}
        min={wake + AWAKE_AT_LEAST}
        max={23 * 60 + 45}
        step={CLOCK_STEP}
        disabled={game.busy}
        format={clockText}
        onChange={(value) => update({ wake, sleep: value })}
      />
    </Section>
  );
}

const NUMBER_PRESETS: readonly NumberRange[] = [
  { from: 1, to: 10 },
  { from: 1, to: 20 },
  { from: 10, to: 50 },
  { from: 1, to: 100 },
];

/** 「猜猜看」裡聽數字的範圍；孩子會了再慢慢調大 */
function NumberRangeSettings({ game }: { game: Game }) {
  const { from, to } = game.snapshot.settings.numberRange;
  const update = (numberRange: NumberRange) => void game.updateSettings({ numberRange });
  const plain = (value: number) => String(value);
  return (
    <Section title="猜猜看：聽數字">
      <T color={COLORS.muted}>{`精靈用英文唸 ${from} 到 ${to} 之間的數字，孩子從三張數字卡選出來。`}</T>
      <Row>
        {NUMBER_PRESETS.map((preset) => (
          <Button
            key={`${preset.from}-${preset.to}`}
            selected={preset.from === from && preset.to === to}
            disabled={game.busy}
            onPress={() => update(preset)}
          >
            {`${preset.from}–${preset.to}`}
          </Button>
        ))}
      </Row>
      <Stepper
        label="最小"
        value={from}
        min={NUMBER_LOWEST}
        max={to - NUMBER_SPAN}
        step={1}
        disabled={game.busy}
        format={plain}
        onChange={(value) => update({ from: value, to })}
      />
      <Stepper
        label="最大"
        value={to}
        min={from + NUMBER_SPAN}
        max={NUMBER_HIGHEST}
        step={5}
        disabled={game.busy}
        format={plain}
        onChange={(value) => update({ from, to: value })}
      />
    </Section>
  );
}

const signed = (n: number) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
/** 一頁剛好放得進手機畫面 */
const HISTORY_PAGE = 8;

function describe(t: StarTransaction) {
  if (t.type === "UNDO") return "復原";
  return t.actor === "CHILD" ? "孩子加星" : t.type === "ADD" ? "家長加星" : "家長扣星";
}

function History({ game }: { game: Game }) {
  const { transactions } = game.snapshot;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(transactions.length / HISTORY_PAGE));
  const at = Math.min(page, pages - 1);
  const undoable = findUndoable(transactions);
  const reversed = reversedIds(transactions);
  const recent = [...transactions].reverse().slice(at * HISTORY_PAGE, (at + 1) * HISTORY_PAGE);
  return (
    <Section
      title="操作紀錄"
      action={
        <Button disabled={game.busy || !undoable} onPress={() => void game.undoLatest()}>
          {undoable ? `復原（${signed(undoable.amount)}）` : "沒有可復原的"}
        </Button>
      }
    >
      {recent.length === 0 && <T>還沒有紀錄。加第一顆星星後會出現在這裡。</T>}
      {recent.map((t) => {
        const undone = reversed.has(t.id);
        return (
          <View key={t.id} style={styles.record}>
            <T bold style={[styles.amount, undone && styles.undone]}>
              {signed(t.amount)}
            </T>
            <T style={styles.grow}>{`${describe(t)}${t.reason ? `：${t.reason}` : ""}${undone ? "（已復原）" : ""}`}</T>
            <T size={0.9} color={COLORS.muted}>
              {timeOf(t.createdAt)}
            </T>
          </View>
        );
      })}
      {pages > 1 && (
        <View style={styles.pager}>
          <Button disabled={at === 0} onPress={() => setPage(at - 1)}>
            較新
          </Button>
          <T center style={styles.grow}>{`${at + 1} / ${pages}`}</T>
          <Button disabled={at === pages - 1} onPress={() => setPage(at + 1)}>
            較早
          </Button>
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  card: { gap: 8, padding: 14, borderRadius: 18, backgroundColor: COLORS.nightDeep },
  record: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 7, borderTopWidth: 1, borderTopColor: COLORS.line },
  amount: { width: 34 },
  pager: { flexDirection: "row", alignItems: "center", gap: 10 },
  sound: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: COLORS.nightDeep },
  volume: { flexDirection: "row", alignItems: "center", gap: 10 },
  percent: { width: 52 },
  undone: { textDecorationLine: "line-through" },
});
