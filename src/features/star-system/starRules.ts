import type { Actor, EvolutionRecord, GameSettings, StarTransaction } from "../../shared/types/game";
import { MAX_OPEN_STAGE } from "../../shared/constants/defaults";

/** 交易一律依寫入順序排列，舊的在前 */
export interface StarState {
  stars: number;
  transactions: StarTransaction[];
  evolutions: EvolutionRecord[];
  settings: GameSettings;
}

export interface StarRequest {
  amount: number;
  actor: Actor;
  reason?: string;
}

/** 由呼叫端提供，讓規則本身不依賴時鐘與亂數 */
export interface Stamp {
  id: string;
  now: Date;
}

export type Rejection = "NOT_ALLOWED" | "DAILY_LIMIT" | "NO_STARS" | "NOTHING_TO_UNDO";

export interface Accepted {
  ok: true;
  stars: number;
  transaction: StarTransaction;
  /** 本次首次達標時才有 */
  evolution?: EvolutionRecord;
}

export type StarOutcome = Accepted | { ok: false; rejection: Rejection };

const PARENT_AMOUNTS = [1, 2, 3, -1, -2];

export function changeStars(state: StarState, request: StarRequest, stamp: Stamp): StarOutcome {
  const { amount, actor } = request;
  const allowed = actor === "PARENT" ? PARENT_AMOUNTS.includes(amount) : amount === 1;
  if (!allowed) return { ok: false, rejection: "NOT_ALLOWED" };
  if (actor === "CHILD" && childStarsLeft(state, stamp.now) === 0) {
    return { ok: false, rejection: "DAILY_LIMIT" };
  }
  if (amount < 0 && state.stars === 0) return { ok: false, rejection: "NO_STARS" };

  const reason = request.reason?.trim();
  return accept(state, stamp, {
    id: stamp.id,
    requestedAmount: amount,
    amount: Math.max(amount, -state.stars),
    type: amount > 0 ? "ADD" : "SUBTRACT",
    actor,
    createdAt: stamp.now.toISOString(),
    ...(reason ? { reason } : {}),
  });
}

/** 復原最近一筆尚未復原的交易，僅供家長使用 */
export function undoLatest(state: StarState, stamp: Stamp): StarOutcome {
  const target = findUndoable(state.transactions);
  if (!target) return { ok: false, rejection: "NOTHING_TO_UNDO" };
  return accept(state, stamp, {
    id: stamp.id,
    requestedAmount: -target.amount,
    amount: -target.amount,
    type: "UNDO",
    actor: "PARENT",
    createdAt: stamp.now.toISOString(),
    reversesTransactionId: target.id,
  });
}

export function findUndoable(transactions: StarTransaction[]): StarTransaction | undefined {
  const reversed = reversedIds(transactions);
  return transactions.findLast((t) => t.type !== "UNDO" && !reversed.has(t.id));
}

export function reversedIds(transactions: StarTransaction[]): Set<string> {
  return new Set(transactions.flatMap((t) => t.reversesTransactionId ?? []));
}

/** 孩子今天還能自行加幾顆；以裝置當地日期計算，已復原的不計入 */
export function childStarsLeft(
  state: Pick<StarState, "transactions" | "settings">,
  now: Date,
): number {
  const reversed = reversedIds(state.transactions);
  const today = now.toDateString();
  const used = state.transactions
    .filter((t) => t.actor === "CHILD" && t.type === "ADD" && !reversed.has(t.id))
    .filter((t) => new Date(t.createdAt).toDateString() === today)
    .reduce((sum, t) => sum + t.amount, 0);
  return Math.max(0, state.settings.childDailyStarLimit - used);
}

/** 下一個尚未達標且已開放的階段；全部達標時為 undefined */
export function nextMilestone(
  state: Pick<StarState, "evolutions" | "settings">,
): { stage: number; threshold: number } | undefined {
  for (let stage = 1; stage <= MAX_OPEN_STAGE; stage++) {
    const threshold = state.settings.evolutionThresholds[stage];
    if (threshold === undefined) return undefined;
    if (!state.evolutions.some((e) => e.stage === stage)) return { stage, threshold };
  }
  return undefined;
}

function accept(state: StarState, stamp: Stamp, transaction: StarTransaction): Accepted {
  const stars = state.stars + transaction.amount;
  const evolution = reachedMilestone({ ...state, stars }, stamp.now);
  return { ok: true, stars, transaction, ...(evolution ? { evolution } : {}) };
}

/** 目前星星數首次達到下一階段門檻時，回傳要新增的達標紀錄 */
export function reachedMilestone(
  state: Pick<StarState, "stars" | "evolutions" | "settings">,
  now: Date,
): EvolutionRecord | undefined {
  const next = nextMilestone(state);
  if (!next || state.stars < next.threshold) return undefined;
  return { stage: next.stage, reachedAt: now.toISOString() };
}
