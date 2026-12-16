import { pickWeighted } from "../../engine/event-engine/pickWeighted";
import type { LinePool } from "../../engine/dialogue-engine/lines";
import type { Creature } from "../../shared/types/game";
import type { ActionId } from "../creature-system/actions";
import { VISITORS } from "../creature-system/creatures";

export interface VisitLine {
  who: "host" | "visitor";
  pool: LinePool;
  atMs: number;
}

/** 以資料描述事件；動作沿用 actions.ts，新增事件只需要加一筆 */
export interface VisitEvent {
  id: string;
  name: string;
  hostAction: ActionId;
  visitorAction: ActionId;
  prop?: "ball" | "star";
  lines: VisitLine[];
  durationMs: number;
  cooldownMs: number;
  weight: number;
}

export interface Visit {
  visitor: Creature;
  event: VisitEvent;
}

/** 進場與離場各佔的時間，包含在 durationMs 內 */
export const TRAVEL_MS = 1400;

const common = { durationMs: 9000, cooldownMs: 5 * 60_000, weight: 1 };

export const VISIT_EVENTS: readonly VisitEvent[] = [
  {
    ...common,
    id: "hello",
    name: "打招呼",
    hostAction: "feetJump",
    visitorAction: "celebrate",
    lines: [
      { who: "visitor", pool: "visitHello", atMs: 1200 },
      { who: "host", pool: "visitWelcome", atMs: 4400 },
    ],
  },
  {
    ...common,
    id: "dance",
    name: "跳舞",
    durationMs: 11_000,
    hostAction: "dance",
    visitorAction: "dance",
    lines: [
      { who: "visitor", pool: "visitDance", atMs: 1200 },
      { who: "host", pool: "happy", atMs: 5000 },
    ],
  },
  {
    ...common,
    id: "catch",
    name: "丟球",
    durationMs: 11_000,
    hostAction: "smallHop",
    visitorAction: "smallHop",
    prop: "ball",
    lines: [
      { who: "visitor", pool: "visitCatch", atMs: 1400 },
      { who: "host", pool: "visitCatchReply", atMs: 5000 },
    ],
  },
  {
    ...common,
    id: "oops",
    name: "跌倒了",
    hostAction: "lookAround",
    visitorAction: "tumble",
    lines: [
      { who: "visitor", pool: "visitOops", atMs: 2400 },
      { who: "host", pool: "visitCare", atMs: 5200 },
    ],
  },
  {
    ...common,
    id: "gift",
    name: "送星星",
    hostAction: "celebrate",
    visitorAction: "bodyTickle",
    prop: "star",
    lines: [
      { who: "visitor", pool: "visitGift", atMs: 1200 },
      { who: "host", pool: "visitThanks", atMs: 4800 },
    ],
  },
  {
    ...common,
    id: "rest",
    name: "睡午覺",
    durationMs: 12_000,
    hostAction: "nap",
    visitorAction: "nap",
    lines: [{ who: "visitor", pool: "visitRest", atMs: 1400 }],
  },
];

/** 沒有人操作多久後，才可能有訪客 */
export const IDLE_BEFORE_VISIT_MS = 20_000;
export const VISIT_GAP_MS = 2 * 60_000;
export const VISIT_CHECK_MS = 5000;
const VISIT_CHANCE = 0.3;

export interface VisitLog {
  lastInteractionAt: number;
  lastVisitAt: number;
  /** 各事件上次發生的時間 */
  playedAt: Record<string, number>;
}

/** 判斷現在是否有訪客來，並決定是誰、做什麼 */
export function drawVisit(
  log: VisitLog,
  now: number,
  random: () => number = Math.random,
): Visit | undefined {
  if (now - log.lastInteractionAt < IDLE_BEFORE_VISIT_MS) return undefined;
  if (now - log.lastVisitAt < VISIT_GAP_MS) return undefined;
  if (random() >= VISIT_CHANCE) return undefined;
  const ready = VISIT_EVENTS.filter((event) => {
    const playedAt = log.playedAt[event.id];
    return playedAt === undefined || now - playedAt >= event.cooldownMs;
  });
  const event = pickWeighted(ready, (e) => e.weight, random);
  const visitor = pickWeighted(VISITORS, () => 1, random);
  return event && visitor && { event, visitor };
}
