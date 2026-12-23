import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/effects";
import { finish, moodOf, pickAmbient, request, RESTING, start, type Behavior } from "../../engine/behavior-engine/behavior";
import { pickLine, type Line, type LinePool } from "../../engine/dialogue-engine/lines";
import type { CreatureAttribute } from "../../shared/types/game";
import type { DayPart } from "../habits/dayParts";
import type { SeasonId } from "../season/seasons";
import { callSeasonGuest, drawVisit, VISIT_CHECK_MS, VISIT_GAP_MS, type Visit, type VisitLog } from "../social-system/visits";
import type { StarNews } from "../star-system/useGame";
import type { Spell } from "./spells";
import { actionSpec, TOUCH_ACTIONS, type ActionId, type TouchPart } from "./actions";

const SPEECH_MS = 3500;
/** 自言自語的間隔；觸控與星星的回應不受限 */
const CHATTER_COOLDOWN_MS = 45_000;
/** 動作之間的空檔：短到不呆板，又留時間看呼吸和眨眼 */
const AMBIENT_DELAY_MS = { min: 700, max: 2200 };
/** 開啟遊戲後，至少隔這麼久才可能有第一位訪客 */
const FIRST_VISIT_MS = 40_000;
/** 距離進化剩幾顆以內時，會說「快要進化了」 */
const ALMOST_STARS = 3;

export interface Speech {
  line?: Line;
  who: "host" | "visitor";
}

export interface CreatureOptions {
  attribute?: CreatureAttribute;
  audio: AudioEngine;
  /** 首頁在最上層時才自己活動；離開首頁或開啟對話框時安靜等待 */
  active: boolean;
  visitsEnabled: boolean;
  /** 節日期間有節日客人來玩 */
  season?: SeasonId;
  /** 跟著家長設定的作息：早上打招呼、睡前想睡、晚上睡覺 */
  dayPart: DayPart;
}

/** 打開遊戲時依時間打招呼 */
const HELLO: Record<DayPart, LinePool> = {
  morning: "morning",
  day: "greeting",
  evening: "greeting",
  bedtime: "bedtime",
  night: "night",
};

export interface CreatureControl {
  behavior: Behavior;
  speech: Speech;
  visit?: Visit;
  /** 飛向精靈的星星；id 改變時重播 */
  flight: { id: number; count: number };
  touch(part: TouchPart): void;
  /** 唸咒語；正在忙（接待訪客、拿星星）時回傳 false */
  cast(spell: Spell): boolean;
  /** 走到孩子點的地方 */
  stroll(): void;
  /** 跟公主一起做動作 */
  join(action: ActionId): void;
  /** 畫面上任何一次觸碰；有人在玩時訪客不會來 */
  lastTouch(): void;
  /** 還沒說過話時，開口打招呼 */
  welcome(): void;
  onStarNews(news: StarNews): void;
  onSaveFailed(): void;
  beginEvolution(): void;
  endEvolution(evolved: boolean): void;
  /** 叫節日客人馬上來玩；正在忙時回傳 false */
  callGuest(): boolean;
  /** 孩子點了星星蛋，小星獸說說蛋的近況 */
  talkAboutEgg(pool: LinePool): void;
}

export function useCreature(options: CreatureOptions): CreatureControl {
  const { attribute, audio, active, season, dayPart } = options;
  const asleep = dayPart === "night";
  // 睡前和晚上不會有朋友來玩
  const visitsEnabled = options.visitsEnabled && dayPart !== "bedtime" && !asleep;
  const [behavior, setBehavior] = useState(RESTING);
  const [speech, setSpeech] = useState<Speech>(() => ({ who: "host", line: pickLine(HELLO[dayPart]) }));
  const [visit, setVisit] = useState<Visit>();
  const [flight, setFlight] = useState({ id: 0, count: 0 });
  const lastLineId = useRef("");
  const lastChatter = useRef(-Infinity);
  const lastStarAt = useRef(-Infinity);
  const goodnightTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(goodnightTimer.current), []);
  const visitLog = useRef<VisitLog>(undefined);
  visitLog.current ??= {
    lastInteractionAt: performance.now(),
    lastVisitAt: performance.now() - VISIT_GAP_MS + FIRST_VISIT_MS,
    playedAt: {},
  };

  const play = useCallback((action: ActionId) => {
    const now = performance.now();
    setBehavior((current) => start(current, action, now));
  }, []);

  const sayLine = useCallback(
    (line: Line, important: boolean, who: Speech["who"] = "host") => {
      lastLineId.current = line.id;
      setSpeech({ who, line });
      audio.speak(line, important);
    },
    [audio],
  );
  const say = useCallback(
    (pool: LinePool, important: boolean, who?: Speech["who"]) =>
      sayLine(pickLine(pool, lastLineId.current), important, who),
    [sayLine],
  );

  const lastTouch = useCallback(() => {
    visitLog.current!.lastInteractionAt = performance.now();
  }, []);
  const welcome = useCallback(() => {
    if (!lastLineId.current) say(HELLO[dayPart], false);
  }, [say, dayPart]);

  const visiting = behavior.action === "visit";
  const welcomeGuest = useCallback(
    (arrival: Visit) => {
      const now = performance.now();
      visitLog.current!.playedAt[arrival.event.id] = now;
      visitLog.current!.lastVisitAt = now;
      setVisit(arrival);
      play("visit");
      audio.play("visitor");
    },
    [audio, play],
  );
  // 精靈大半時間都在動，客人先在門外等，牠一停下來就進門
  const arriving = useRef<Visit>(undefined);

  // 有動作時等它播完；沒有動作時隔一陣子自己找事做
  useEffect(() => {
    const { action, run } = behavior;
    if (action) {
      const durationMs = action === "visit" ? visit?.event.durationMs : actionSpec(action).durationMs;
      if (durationMs === undefined) return;
      const timer = setTimeout(() => setBehavior((current) => finish(current, run)), durationMs);
      return () => clearTimeout(timer);
    }
    if (!active) return;
    const { min, max } = AMBIENT_DELAY_MS;
    const timer = setInterval(
      () => {
        const now = performance.now();
        const arrival = arriving.current;
        if (arrival) {
          arriving.current = undefined;
          welcomeGuest(arrival);
          return;
        }
        const mood =
          dayPart === "bedtime" ? "sleepy" : moodOf(now - visitLog.current!.lastInteractionAt, now - lastStarAt.current);
        // 睡覺時間一直睡，被叫醒也很快又睡著
        const next = asleep ? "nap" : pickAmbient(behavior, now, attribute, Math.random, mood);
        if (!next) return;
        play(next);
        const pool = actionSpec(next).lines;
        if (pool && !asleep && now - lastChatter.current >= CHATTER_COOLDOWN_MS) {
          lastChatter.current = now;
          say(pool, false);
        }
      },
      // 睡著時一覺接一覺，不會醒來東張西望
      asleep ? 60 : min + Math.random() * (max - min),
    );
    return () => clearInterval(timer);
  }, [behavior, visit, attribute, active, play, say, welcomeGuest, dayPart, asleep]);

  // 閒置一陣子後，偶爾有訪客
  useEffect(() => {
    if (!active || !visitsEnabled || visiting) return;
    const timer = setInterval(() => {
      arriving.current ??= drawVisit(visitLog.current!, performance.now(), Math.random, season);
    }, VISIT_CHECK_MS);
    return () => {
      clearInterval(timer);
      arriving.current = undefined;
    };
  }, [active, visitsEnabled, visiting, season]);

  // 訪客在場時依序說話；被星星或進化打斷時，未說的台詞一併取消
  useEffect(() => {
    if (!visiting || !visit) return;
    const timers = visit.event.lines.map(({ who, pool, atMs }) =>
      setTimeout(() => say(pool, false, who), atMs),
    );
    return () => timers.forEach(clearTimeout);
  }, [visiting, visit, say]);

  // 離開首頁時收掉已經飛完的星星，避免回來時重播
  useEffect(() => {
    if (!active) setFlight((current) => ({ ...current, count: 0 }));
  }, [active]);

  // 離開首頁時送走訪客
  useEffect(() => {
    if (active || !visiting) return;
    setBehavior((current) => finish(current, current.run));
  }, [active, visiting]);

  useEffect(() => {
    if (!speech.line) return;
    const timer = setTimeout(() => setSpeech({ who: "host" }), SPEECH_MS);
    return () => clearTimeout(timer);
  }, [speech]);

  return {
    behavior,
    speech,
    visit: visiting ? visit : undefined,
    flight,
    lastTouch,
    welcome,
    cast({ action, line }) {
      if (request(behavior, action) === behavior) return false;
      setBehavior((current) => request(current, action));
      audio.play("addStar");
      sayLine(line, true);
      return true;
    },
    callGuest() {
      if (!season || visiting || behavior.action === "evolve") return false;
      const arrival = callSeasonGuest(season, visit?.event.id);
      if (!arrival) return false;
      arriving.current = undefined;
      welcomeGuest(arrival);
      return true;
    },
    talkAboutEgg(pool) {
      // 和摸摸牠一樣：正在回應星星或接待訪客時不搶話
      const action = asleep ? "yawn" : "feetJump";
      if (start(behavior, action, 0) === behavior) return;
      play(action);
      say(pool, true);
    },
    stroll() {
      setBehavior((current) => request(current, "walk"));
    },
    join(action) {
      setBehavior((current) => request(current, action));
    },
    touch(part) {
      audio.play("tap");
      const action = asleep ? "yawn" : TOUCH_ACTIONS[part];
      // 正在回應星星或接待訪客時不搶話
      if (start(behavior, action, 0) === behavior) return;
      play(action);
      say(asleep ? "night" : actionSpec(action).lines!, false);
    },
    onStarNews({ outcome, starsToEvolve, giftReached, toyReached, powerUp, habit, readyForBed, egg }) {
      if (!outcome.ok) {
        if (outcome.rejection !== "DAILY_LIMIT") return;
        play("headPat");
        say("dailyLimit", true);
        return;
      }
      const { transaction, evolution } = outcome;
      if (transaction.type === "UNDO") return;
      if (transaction.type === "SUBTRACT") {
        play("ponder");
        audio.play("subtractStar");
        say("subtract", true);
        return;
      }
      play("celebrate");
      lastStarAt.current = performance.now();
      // 拿到禮物或裝備時，用更隆重的音效
      audio.play(giftReached || toyReached || powerUp === "gear" ? "evolved" : "addStar");
      const almost = starsToEvolve !== undefined && starsToEvolve <= ALMOST_STARS;
      const pool: LinePool = evolution
        ? "evolutionReady"
        : giftReached
          ? "giftReady"
          : toyReached
            ? "toyBox"
            : powerUp === "gear"
              ? "newGear"
              : habit
                ? habit.praise
                : powerUp === "level"
                  ? "levelUp"
                  : almost
                    ? "almostEvolve"
                    : "add";
      say(pool, true);
      // 稱讚完再說蛋的事，最後才說晚安
      const after: LinePool[] = [];
      if (egg) after.push(egg === "ready" ? "eggReady" : "eggGrew");
      if (readyForBed && (dayPart === "evening" || dayPart === "bedtime" || asleep)) after.push("goodnight");
      clearTimeout(goodnightTimer.current);
      const sayNext = (index: number) => {
        const next = after[index];
        if (!next) return;
        goodnightTimer.current = setTimeout(() => {
          say(next, true);
          sayNext(index + 1);
        }, SPEECH_MS);
      };
      sayNext(0);
      setFlight((current) => ({ id: current.id + 1, count: transaction.amount }));
    },
    onSaveFailed() {
      play("ponder");
      say("saveFailed", true);
    },
    beginEvolution() {
      audio.hush();
      play("evolve");
    },
    endEvolution(evolved) {
      setBehavior((current) => finish(current, current.run));
      if (!evolved) return;
      play("celebrate");
      say("evolved", true);
    },
  };
}
