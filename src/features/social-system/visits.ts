import { pickWeighted } from "../../engine/event-engine/pickWeighted";
import type { LinePool } from "../../engine/dialogue-engine/lines";
import type { Creature } from "../../shared/types/game";
import type { SeasonId } from "../season/seasons";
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
  prop?: "ball" | "star" | "present" | "redEnvelope";
  lines: VisitLine[];
  durationMs: number;
  cooldownMs: number;
  weight: number;
}

export interface Visit {
  visitor: Creature;
  event: VisitEvent;
  /** 節日客人，例如聖誕老公公 */
  special?: boolean;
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

/** 節日客人專屬的活動；沒有列出的節日，客人照一般朋友的方式玩 */
export const SEASON_EVENTS: Partial<Record<SeasonId, readonly VisitEvent[]>> = {
  christmas: [
    {
      ...common,
      id: "santa-hello",
      name: "聖誕快樂",
      hostAction: "feetJump",
      visitorAction: "celebrate",
      lines: [
        { who: "visitor", pool: "santaHello", atMs: 1200 },
        { who: "host", pool: "santaThanks", atMs: 4600 },
      ],
    },
    {
      ...common,
      id: "santa-dance",
      name: "聖誕舞",
      durationMs: 11_000,
      hostAction: "dance",
      visitorAction: "dance",
      lines: [
        { who: "visitor", pool: "santaDance", atMs: 1200 },
        { who: "host", pool: "happy", atMs: 5400 },
      ],
    },
    {
      ...common,
      id: "santa-gift",
      name: "送禮物",
      durationMs: 10_000,
      hostAction: "celebrate",
      visitorAction: "bodyTickle",
      prop: "present",
      lines: [
        { who: "visitor", pool: "santaGift", atMs: 1200 },
        { who: "host", pool: "santaThanks", atMs: 5600 },
      ],
    },
    {
      ...common,
      id: "santa-rest",
      name: "休息",
      durationMs: 12_000,
      hostAction: "nap",
      visitorAction: "nap",
      lines: [{ who: "visitor", pool: "santaRest", atMs: 1400 }],
    },
  ],
  lunarNewYear: [
    {
      ...common,
      id: "lion-hello",
      name: "新年快樂",
      hostAction: "feetJump",
      visitorAction: "celebrate",
      lines: [
        { who: "visitor", pool: "lionHello", atMs: 1200 },
        { who: "host", pool: "lionThanks", atMs: 4600 },
      ],
    },
    {
      ...common,
      id: "lion-dance",
      name: "舞獅",
      durationMs: 11_000,
      hostAction: "dance",
      visitorAction: "dance",
      lines: [
        { who: "visitor", pool: "lionDance", atMs: 1200 },
        { who: "host", pool: "happy", atMs: 5400 },
      ],
    },
    {
      ...common,
      id: "lion-gift",
      name: "送紅包",
      durationMs: 10_000,
      hostAction: "celebrate",
      visitorAction: "bodyTickle",
      prop: "redEnvelope",
      lines: [
        { who: "visitor", pool: "lionGift", atMs: 1200 },
        { who: "host", pool: "lionThanks", atMs: 5600 },
      ],
    },
    {
      ...common,
      id: "lion-rest",
      name: "休息",
      durationMs: 12_000,
      hostAction: "nap",
      visitorAction: "nap",
      lines: [{ who: "visitor", pool: "lionRest", atMs: 1400 }],
    },
  ],
};

/** 節日期間，來串門子的有多少機會是節日客人 */
const SEASON_GUEST_CHANCE = 0.6;

/** 叫節日客人來玩；選和上次不同的活動 */
export function callSeasonGuest(season: SeasonId, last?: string, random: () => number = Math.random): Visit | undefined {
  const events = SEASON_EVENTS[season] ?? VISIT_EVENTS;
  const fresh = events.filter((e) => e.id !== last);
  const event = pickWeighted(fresh.length > 0 ? fresh : events, (e) => e.weight, random);
  const visitor = VISITORS[0];
  return event && visitor && { event, visitor, special: true };
}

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
  /** 節日期間有節日客人 */
  season?: SeasonId,
): Visit | undefined {
  if (now - log.lastInteractionAt < IDLE_BEFORE_VISIT_MS) return undefined;
  if (now - log.lastVisitAt < VISIT_GAP_MS) return undefined;
  if (random() >= VISIT_CHANCE) return undefined;
  if (season && random() < SEASON_GUEST_CHANCE) {
    const special = callSeasonGuest(season, undefined, random);
    const playedAt = special && log.playedAt[special.event.id];
    if (special && (playedAt === undefined || now - playedAt >= special.event.cooldownMs)) return special;
  }
  const ready = VISIT_EVENTS.filter((event) => {
    const playedAt = log.playedAt[event.id];
    return playedAt === undefined || now - playedAt >= event.cooldownMs;
  });
  const event = pickWeighted(ready, (e) => e.weight, random);
  const visitor = pickWeighted(VISITORS, () => 1, random);
  return event && visitor && { event, visitor };
}
