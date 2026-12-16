import { expect, it } from "vitest";
import type { Gift, StarTransaction } from "../../shared/types/game";
import { giftProgress, numberInChinese, starsCollected, starsCollectedToday } from "./collection";

const change = (id: string, amount: number, day: number, reverses?: string): StarTransaction => ({
  id,
  amount,
  requestedAmount: amount,
  type: reverses ? "UNDO" : amount > 0 ? "ADD" : "SUBTRACT",
  actor: "PARENT",
  createdAt: new Date(2026, 0, day, 12).toISOString(),
  ...(reverses ? { reversesTransactionId: reverses } : {}),
});

it("扣點不減少累計，復原加錯的星星才會", () => {
  const log = [change("a", 3, 1), change("b", -2, 1), change("c", 2, 2)];
  expect(starsCollected(log)).toBe(5);
  expect(starsCollectedToday(log, new Date(2026, 0, 2, 20))).toBe(2);
  expect(starsCollected([...log, change("d", -2, 2, "c")])).toBe(3);
  // 復原扣點不會多算成新收集的星星
  expect(starsCollected([...log.slice(0, 2), change("e", 2, 1, "b")])).toBe(3);
});

it("找出可以領的和下一個禮物", () => {
  const gift = (id: string, stars: number, givenAt?: string): Gift => ({
    id,
    name: id,
    stars,
    ...(givenAt ? { givenAt } : {}),
  });
  const all = [gift("big", 30), gift("small", 5, "2026-01-01"), gift("middle", 10)];
  const progress = giftProgress(10, all);
  expect(progress.gifts.map((g) => g.id)).toEqual(["small", "middle", "big"]);
  expect(progress.ready.map((g) => g.id)).toEqual(["middle"]);
  expect(progress.next).toMatchObject({ gift: { id: "big" }, remaining: 20 });
  expect(giftProgress(30, all).next).toBeUndefined();
});

it.each([
  [1, "一"], [10, "十"], [12, "十二"], [20, "二十"], [25, "二十五"], [100, "一百"], [105, "一百零五"],
  [110, "一百一十"], [112, "一百一十二"], [200, "兩百"], [222, "兩百二十二"], [1000, "一千"], [1005, "一千零五"], [1050, "一千零五十"],
])("%i 唸作 %s", (value, text) => expect(numberInChinese(value)).toBe(text));
