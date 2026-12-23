import { expect, it } from "vitest";
import { powerOf } from "./power";

it("每十顆升一級，並依序得到裝備", () => {
  expect(powerOf(0)).toMatchObject({ level: 1, filled: 0, worn: [], nextGear: { remaining: 5 } });
  expect(powerOf(9)).toMatchObject({ level: 1, filled: 9, worn: ["cape"] });
  expect(powerOf(25)).toMatchObject({ level: 3, filled: 5, worn: ["cape", "aura"] });
  expect(powerOf(80).worn).toHaveLength(4);
  expect(powerOf(80).nextGear).toBeUndefined();
});

it("裝備拿齊後繼續升級，身體也慢慢長大，都有上限", () => {
  expect(powerOf(0)).toMatchObject({ grade: 0, growth: 1, nextGrade: { remaining: 100 } });
  expect(powerOf(66)).toMatchObject({ grade: 0, growth: 1.06 });
  expect(powerOf(100)).toMatchObject({ grade: 1, nextGrade: { remaining: 50 } });
  expect(powerOf(160).grade).toBe(2);
  expect(powerOf(999)).toMatchObject({ grade: 3, growth: 1.1 });
  expect(powerOf(999).nextGrade).toBeUndefined();
});
