import { expect, it } from "vitest";
import { powerOf } from "./power";

it("每十顆升一級，並依序得到裝備", () => {
  expect(powerOf(0)).toMatchObject({ level: 1, filled: 0, worn: [], nextGear: { remaining: 5 } });
  expect(powerOf(9)).toMatchObject({ level: 1, filled: 9, worn: ["cape"] });
  expect(powerOf(25)).toMatchObject({ level: 3, filled: 5, worn: ["cape", "aura"] });
  expect(powerOf(80).worn).toHaveLength(4);
  expect(powerOf(80).nextGear).toBeUndefined();
});
