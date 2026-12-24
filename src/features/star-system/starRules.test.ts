import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../../shared/constants/defaults";
import {
  changeStars,
  childStarsLeft,
  undoLatest,
  type StarOutcome,
  type StarState,
} from "./starRules";

const DAY1 = new Date(2026, 0, 10, 23, 59);
const DAY2 = new Date(2026, 0, 11, 0, 0);
let seq = 0;
const at = (now: Date) => ({ id: `t${++seq}`, now });

const fresh = (stars = 0): StarState => ({
  stars,
  transactions: [],
  evolutions: [],
  settings: DEFAULT_SETTINGS,
});

function apply(state: StarState, outcome: StarOutcome): StarState {
  if (!outcome.ok) throw new Error(outcome.rejection);
  return {
    ...state,
    stars: outcome.stars,
    transactions: [...state.transactions, outcome.transaction],
    evolutions: outcome.evolution ? [...state.evolutions, outcome.evolution] : state.evolutions,
  };
}
const parent = (s: StarState, amount: number) =>
  apply(s, changeStars(s, { amount, actor: "PARENT" }, at(DAY1)));
const child = (s: StarState, now = DAY1) =>
  apply(s, changeStars(s, { amount: 1, actor: "CHILD" }, at(now)));
const undo = (s: StarState) => apply(s, undoLatest(s, at(DAY1)));

describe("加星與扣星", () => {
  it.each([1, 2, 3])("家長可加 %i 顆", (n) => expect(parent(fresh(), n).stars).toBe(n));

  it.each([2, 3, -1, -2, 0, 1.5])("孩子不可自行調整 %d", (amount) => {
    expect(changeStars(fresh(5), { amount, actor: "CHILD" }, at(DAY1))).toEqual({
      ok: false,
      rejection: "NOT_ALLOWED",
    });
  });

  it("扣點超過現有星星時扣到 0，並記錄實際數量", () => {
    const s = parent(fresh(1), -2);
    expect(s.stars).toBe(0);
    expect(s.transactions[0]).toMatchObject({ requestedAmount: -2, amount: -1 });
  });

  it("沒有星星時不可扣點", () => {
    expect(changeStars(fresh(), { amount: -1, actor: "PARENT" }, at(DAY1))).toMatchObject({
      rejection: "NO_STARS",
    });
  });
});

describe("每日上限", () => {
  const full = () => Array.from({ length: 10 }).reduce<StarState>((s) => child(s), fresh());

  it("孩子達上限後不能再加，家長仍可加", () => {
    const s = full();
    expect(changeStars(s, { amount: 1, actor: "CHILD" }, at(DAY1))).toMatchObject({
      rejection: "DAILY_LIMIT",
    });
    expect(parent(s, 3).stars).toBe(13);
  });

  it("過了當地午夜重新計算", () => expect(child(full(), DAY2).stars).toBe(11));

  it("家長加星與已復原的交易不計入", () => {
    expect(childStarsLeft(parent(fresh(), 3), DAY1)).toBe(10);
    expect(childStarsLeft(undo(full()), DAY1)).toBe(1);
  });
});

describe("復原", () => {
  it("還原實際扣除的數量", () => expect(undo(parent(fresh(1), -2)).stars).toBe(1));

  it("連續復原會往前處理，且保留全部紀錄", () => {
    const s = undo(undo(parent(parent(fresh(), 3), -1)));
    expect(s.stars).toBe(0);
    expect(s.transactions.map((t) => t.type)).toEqual(["ADD", "SUBTRACT", "UNDO", "UNDO"]);
    expect(undoLatest(s, at(DAY1))).toMatchObject({ rejection: "NOTHING_TO_UNDO" });
  });
});

describe("進化門檻", () => {
  it("首次達標時記錄，之後扣點、復原或再次達標都不重複", () => {
    let s = parent(fresh(18), 3);
    expect(s.evolutions).toEqual([{ stage: 1, reachedAt: DAY1.toISOString() }]);
    s = parent(undo(s), 3);
    s = parent(parent(s, -2), 2);
    expect(s.evolutions).toHaveLength(1);
  });

  it("差一顆時不觸發", () => expect(parent(fresh(18), 1).evolutions).toEqual([]));

  it("第一階段達標後，50 顆觸發第二階段，100 顆觸發第三階段；還沒開放的第四階段不觸發", () => {
    expect(parent(parent(fresh(18), 3), 3).evolutions).toHaveLength(1);
    const s = { ...fresh(48), evolutions: [{ stage: 1, reachedAt: "" }] };
    expect(parent(s, 1).evolutions).toHaveLength(1);
    expect(parent(s, 3).evolutions.map((e) => e.stage)).toEqual([1, 2]);
    const two = { ...fresh(98), evolutions: [{ stage: 1, reachedAt: "" }, { stage: 2, reachedAt: "" }] };
    expect(parent(two, 1).evolutions).toHaveLength(2);
    expect(parent(two, 2).evolutions.map((e) => e.stage)).toEqual([1, 2, 3]);
    const all = { ...fresh(199), evolutions: [1, 2, 3].map((stage) => ({ stage, reachedAt: "" })) };
    expect(parent(all, 3).evolutions).toHaveLength(3);
  });
});
