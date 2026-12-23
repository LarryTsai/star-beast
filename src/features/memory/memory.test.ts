import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { linesOf } from "../../engine/dialogue-engine/lines";
import type { StarTransaction } from "../../shared/types/game";
import { memoryOf } from "./memory";

const now = new Date(2027, 0, 10, 8);
const at = (d: number, h = 9) => new Date(2027, 0, d, h).toISOString();
let serial = 0;
const star = (d: number, amount = 1, reason?: string): StarTransaction => ({
  id: `t${++serial}`,
  requestedAmount: amount,
  amount,
  type: "ADD",
  actor: "PARENT",
  createdAt: at(d),
  ...(reason ? { reason } : {}),
});
const empty = { transactions: [], evolutions: [], pets: [], princesses: [], questDays: [], room: [] };

describe("小星獸記得昨天", () => {
  it("每句都有英文錄音", () => {
    const pools = ["memoryEvolved", "memoryPet", "memoryPrincess", "memoryQuest", "memoryToy", "memoryHabit", "memoryStars", "memoryPlayed", "memoryMissed"] as const;
    for (const pool of pools) for (const line of linesOf(pool)) expect(english).toHaveProperty(line.id);
  });

  it("第一次玩、什麼都沒有時不說", () => expect(memoryOf(empty, now)).toBeUndefined());

  it("昨天的事挑最特別的一件說", () => {
    const habit = star(9, 1, "好習慣：早上刷牙");
    expect(memoryOf({ ...empty, transactions: [star(9)] }, now)).toBe("memoryPlayed");
    expect(memoryOf({ ...empty, transactions: [star(9, 3), star(9, 3)] }, now)).toBe("memoryStars");
    expect(memoryOf({ ...empty, transactions: [star(9, 3), habit] }, now)).toBe("memoryHabit");
    expect(
      memoryOf({ ...empty, transactions: [habit], pets: [{ egg: 1, petId: "chick", hatchedAt: at(9, 20) }] }, now),
    ).toBe("memoryPet");
    expect(
      memoryOf(
        { ...empty, transactions: [habit], evolutions: [{ stage: 1, reachedAt: at(9), chosenCreatureId: "lightning-1", chosenAt: at(9) }] },
        now,
      ),
    ).toBe("memoryEvolved");
  });

  it("被復原的星星不算", () => {
    const oops = star(9, 3);
    const undo: StarTransaction = { ...star(9, -3), type: "UNDO", reversesTransactionId: oops.id };
    expect(memoryOf({ ...empty, transactions: [star(1), oops, undo] }, now)).toBe("memoryMissed");
  });

  it("好幾天沒來說好想你；今天已經玩過就不說", () => {
    expect(memoryOf({ ...empty, transactions: [star(3)] }, now)).toBe("memoryMissed");
    expect(memoryOf({ ...empty, transactions: [star(3), { ...star(10), createdAt: at(10, 7) }] }, now)).toBeUndefined();
  });
});
