import {
  ACTIONS,
  AMBIENT_ACTIONS,
  PRIORITY,
  actionSpec,
  type ActionId,
  type CreatureState,
} from "../../features/creature-system/actions";
import { pickWeighted } from "../event-engine/pickWeighted";
import type { CreatureAttribute } from "../../shared/types/game";

export interface Behavior {
  /** 沒有動作時為一般待機（呼吸、眨眼） */
  action?: ActionId;
  /** 每次開始新動作遞增，用來重播動畫並辨識過期的結束通知 */
  run: number;
  lastAmbient?: ActionId;
  /** 自主動作上次開始的時間 */
  playedAt: Partial<Record<ActionId, number>>;
}

export const RESTING: Behavior = { run: 0, playedAt: {} };

export const stateOf = (behavior: Behavior): CreatureState =>
  behavior.action ? ACTIONS[behavior.action].state : "IDLE";

/** 要求播放動作；優先權不足時維持原狀 */
export function start(behavior: Behavior, action: ActionId, now: number): Behavior {
  const wanted = actionSpec(action).priority;
  const current = behavior.action ? actionSpec(behavior.action).priority : 0;
  // 自主動作不互相打斷；觸控與星星可以重新觸發，讓每次操作都有回饋
  if (wanted < current || (wanted === current && wanted === PRIORITY.AMBIENT)) return behavior;

  const next = { ...behavior, action, run: behavior.run + 1 };
  if (wanted !== PRIORITY.AMBIENT) return next;
  return { ...next, lastAmbient: action, playedAt: { ...behavior.playedAt, [action]: now } };
}

/** 孩子主動要求的動作（唸咒語、點地板叫牠過去）：可以打斷自主動作和觸控，但不打斷星星、訪客和進化 */
export function request(behavior: Behavior, action: ActionId): Behavior {
  const current = behavior.action ? actionSpec(behavior.action).priority : 0;
  return current > PRIORITY.TOUCH ? behavior : { ...behavior, action, run: behavior.run + 1 };
}

/** 動作播完後回到待機；已被其他動作取代時忽略 */
export function finish(behavior: Behavior, run: number): Behavior {
  if (behavior.run !== run) return behavior;
  return { ...behavior, action: undefined };
}

/** 精靈現在的心情，會讓某些動作比較常出現 */
export type Mood = "calm" | "excited" | "sleepy";

/** 心情對權重的倍數；沒列出的維持 1 */
const MOOD_WEIGHT: Record<Mood, Partial<Record<ActionId, number>>> = {
  calm: {},
  // 剛拿到星星：蹦蹦跳跳、跳舞，少睡覺
  excited: { dance: 3, smallHop: 3, chaseStar: 3, chaseTail: 2, walk: 1.5, nap: 0, yawn: 0.3, sit: 0.5 },
  // 很久沒人理：坐下、打哈欠、睡午覺，偶爾還是走動
  sleepy: { nap: 4, yawn: 3, sit: 2, watchStar: 2, walk: 0.4, dance: 0.3, chaseTail: 0.3, chaseStar: 0.3 },
};

/** 由上次互動和上次拿到星星，推算現在的心情 */
export function moodOf(sinceTouchMs: number, sinceStarMs: number): Mood {
  if (sinceStarMs < 30_000) return "excited";
  if (sinceTouchMs > 120_000) return "sleepy";
  return "calm";
}

/** 依權重抽一個自主動作，排除冷卻中的、上一個，以及其他屬性專屬的 */
export function pickAmbient(
  behavior: Behavior,
  now: number,
  attribute?: CreatureAttribute,
  random: () => number = Math.random,
  mood: Mood = "calm",
): ActionId | undefined {
  const ready = AMBIENT_ACTIONS.filter((id) => {
    const only = actionSpec(id).attribute;
    if (only && only !== attribute) return false;
    const playedAt = behavior.playedAt[id];
    const cooled = playedAt === undefined || now - playedAt >= (actionSpec(id).cooldownMs ?? 0);
    return cooled && id !== behavior.lastAmbient;
  });
  return pickWeighted(ready, (id) => (actionSpec(id).weight ?? 0) * (MOOD_WEIGHT[mood][id] ?? 1), random);
}
