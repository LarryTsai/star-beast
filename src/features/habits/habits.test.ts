import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { linesOf } from "../../engine/dialogue-engine/lines";
import type { StarTransaction } from "../../shared/types/game";
import { chosenHabits, habitById, habitReason, HABITS, habitsDoneOn, habitsInOrder, readyForBed } from "./habits";

const today = new Date(2026, 11, 23, 20);
let serial = 0;
const star = (reason: string | undefined, at = today, extra: Partial<StarTransaction> = {}): StarTransaction => ({
  id: `t${++serial}`,
  requestedAmount: 1,
  amount: 1,
  type: "ADD",
  actor: "PARENT",
  createdAt: at.toISOString(),
  ...(reason ? { reason } : {}),
  ...extra,
});
const reasonOf = (id: string) => habitReason(habitById(id)!);

describe("好習慣卡", () => {
  it("每張卡都有自己的 ID、圖示和稱讚的話，也都有英文錄音的句子", () => {
    expect(new Set(HABITS.map((h) => h.id)).size).toBe(HABITS.length);
    expect(new Set(HABITS.map(habitReason)).size).toBe(HABITS.length);
    for (const habit of HABITS) {
      expect(habit.emoji).not.toBe("");
      for (const line of linesOf(habit.praise)) expect(english).toHaveProperty(line.id);
    }
    for (const pool of ["morning", "bedtime", "night", "goodnight"] as const)
      for (const line of linesOf(pool)) expect(english).toHaveProperty(line.id);
  });

  it("只顯示家長選的卡，照目錄順序，不認得的略過", () => {
    expect(chosenHabits(["bath", "dragon", "morning-teeth"]).map((h) => h.id)).toEqual(["morning-teeth", "bath"]);
  });

  it("今天加過星星的卡算做到了；昨天的、被復原的、一般加星都不算", () => {
    const undone = star(reasonOf("bath"));
    const done = habitsDoneOn(
      [
        star(reasonOf("night-teeth")),
        star(reasonOf("tidy-toys"), new Date(2026, 11, 22, 20)),
        undone,
        star(undefined, today, { id: "u1", type: "UNDO", amount: -1, requestedAmount: -1, reversesTransactionId: undone.id }),
        star("自己收好玩具"),
      ],
      today,
    );
    expect([...done]).toEqual(["night-teeth"]);
  });

  it("現在該做的卡排前面", () => {
    const habits = chosenHabits(["morning-teeth", "tidy-toys", "night-teeth"]);
    expect(habitsInOrder(habits, "morning").map((h) => h.id)).toEqual(["morning-teeth", "tidy-toys", "night-teeth"]);
    expect(habitsInOrder(habits, "day").map((h) => h.id)).toEqual(["tidy-toys", "morning-teeth", "night-teeth"]);
    expect(habitsInOrder(habits, "bedtime").map((h) => h.id)).toEqual(["night-teeth", "tidy-toys", "morning-teeth"]);
  });

  it("睡前的卡全部做到才說晚安；沒選睡前的卡時不說", () => {
    const habits = chosenHabits(["tidy-toys", "night-teeth", "bed-on-time"]);
    expect(readyForBed(habits, new Set(["night-teeth"]))).toBe(false);
    expect(readyForBed(habits, new Set(["night-teeth", "bed-on-time"]))).toBe(true);
    expect(readyForBed(chosenHabits(["tidy-toys"]), new Set(["tidy-toys"]))).toBe(false);
  });
});
