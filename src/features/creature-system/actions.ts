import type { LinePool } from "../../engine/dialogue-engine/lines";
import type { Creature, CreatureAttribute } from "../../shared/types/game";

export type CreatureState =
  | "IDLE"
  | "HAPPY"
  | "SAD"
  | "PLAYING"
  | "DANCING"
  | "SLEEPING"
  | "VISITING"
  | "EVOLVING";

/** 數字大的可以打斷數字小的 */
export const PRIORITY = { AMBIENT: 1, TOUCH: 2, VISIT: 3, STAR: 4, EVOLUTION: 5 } as const;

export type TouchPart = "head" | "body" | "feet" | "tail" | "hold";
export type Eyes = "open" | "happy" | "closed" | "wide";
export type Mouth = "smile" | "open" | "flat" | "small";

export interface ActionSpec {
  state: CreatureState;
  priority: number;
  /** 省略時持續到被明確結束 */
  durationMs?: number;
  eyes: Eyes;
  mouth: Mouth;
  /** 僅自主動作使用：被抽中的權重 */
  weight?: number;
  /** 僅自主動作使用：播放後多久內不再抽中 */
  cooldownMs?: number;
  lines?: LinePool;
  /** 只有這個屬性的精靈會自主播放 */
  attribute?: CreatureAttribute;
}

const idle = { state: "IDLE", priority: PRIORITY.AMBIENT, weight: 3, cooldownMs: 15_000 } as const;
const funny = { state: "PLAYING", priority: PRIORITY.AMBIENT, weight: 2, cooldownMs: 40_000 } as const;
const touch = { state: "HAPPY", priority: PRIORITY.TOUCH } as const;

/** 呼吸與眨眼是基本狀態，不列為動作 */
export const ACTIONS = {
  // 待機
  lookAround: { ...idle, durationMs: 2800, eyes: "open", mouth: "smile" },
  stretch: { ...idle, durationMs: 2400, eyes: "closed", mouth: "open" },
  yawn: { ...idle, durationMs: 2400, eyes: "closed", mouth: "open", lines: "sleepy" },
  sit: { ...idle, durationMs: 4000, eyes: "open", mouth: "smile" },
  smallHop: { ...idle, durationMs: 1400, eyes: "open", mouth: "smile" },
  watchStar: { ...idle, durationMs: 4000, eyes: "wide", mouth: "small" },
  // 最常出現的動作：在房間裡換個位置，畫面才不會呆板
  walk: { ...idle, weight: 18, cooldownMs: 2500, durationMs: 3000, eyes: "open", mouth: "smile" },
  nap: {
    ...idle,
    state: "SLEEPING",
    weight: 1,
    cooldownMs: 90_000,
    durationMs: 7000,
    eyes: "closed",
    mouth: "small",
    lines: "sleepy",
  },
  // 搞笑
  chaseTail: { ...funny, durationMs: 3000, eyes: "wide", mouth: "open", lines: "funny" },
  sneeze: { ...funny, durationMs: 2200, eyes: "wide", mouth: "small", lines: "sneeze" },
  tumble: { ...funny, durationMs: 2800, eyes: "wide", mouth: "small", lines: "funny" },
  dance: { ...funny, state: "DANCING", durationMs: 3600, eyes: "happy", mouth: "open", lines: "happy" },
  chaseStar: { ...funny, durationMs: 3600, eyes: "wide", mouth: "open", lines: "funny" },
  // 進化後的專屬動作
  zap: {
    ...funny,
    attribute: "LIGHTNING",
    weight: 4,
    durationMs: 2600,
    eyes: "wide",
    mouth: "open",
    lines: "zap",
  },
  glow: {
    ...funny,
    attribute: "STAR",
    weight: 4,
    durationMs: 3600,
    eyes: "closed",
    mouth: "smile",
    lines: "glow",
  },
  // 觸控
  headPat: { ...touch, durationMs: 1500, eyes: "happy", mouth: "smile", lines: "headPat" },
  bodyTickle: { ...touch, durationMs: 1500, eyes: "happy", mouth: "open", lines: "tickle" },
  feetJump: { ...touch, durationMs: 1100, eyes: "open", mouth: "open", lines: "tickle" },
  tailSurprise: { ...touch, durationMs: 1800, eyes: "wide", mouth: "small", lines: "surprised" },
  hug: { ...touch, durationMs: 2400, eyes: "happy", mouth: "smile", lines: "hug" },
  // 星星
  celebrate: { state: "HAPPY", priority: PRIORITY.STAR, durationMs: 1800, eyes: "happy", mouth: "open" },
  ponder: { state: "SAD", priority: PRIORITY.STAR, durationMs: 3000, eyes: "open", mouth: "flat" },
  // 串門子進行中，時間由事件決定；觸控不會趕走訪客，星星與進化優先
  visit: { state: "VISITING", priority: PRIORITY.VISIT, eyes: "happy", mouth: "smile" },
  // 進化儀式進行中，由儀式結束時解除
  evolve: { state: "EVOLVING", priority: PRIORITY.EVOLUTION, eyes: "wide", mouth: "open" },
} as const satisfies Record<string, ActionSpec>;

export type ActionId = keyof typeof ACTIONS;

export const actionSpec = (id: ActionId): ActionSpec => ACTIONS[id];

/** 只有這隻精靈會做的動作 */
export const signatureActions = (creature: Creature): ActionId[] =>
  creature.attribute
    ? AMBIENT_ACTIONS.filter((id) => actionSpec(id).attribute === creature.attribute)
    : [];

export const AMBIENT_ACTIONS = (Object.keys(ACTIONS) as ActionId[]).filter(
  (id) => actionSpec(id).priority === PRIORITY.AMBIENT,
);

export const TOUCH_ACTIONS: Record<TouchPart, ActionId> = {
  head: "headPat",
  body: "bodyTickle",
  feet: "feetJump",
  tail: "tailSurprise",
  hold: "hug",
};
