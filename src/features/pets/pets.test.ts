import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { linesOf } from "../../engine/dialogue-engine/lines";
import type { PetRecord, StarTransaction } from "../../shared/types/game";
import { habitById, habitReason } from "../habits/habits";
import { EGG_DAYS, eggState, habitDays, newestPets, petOfEgg, PETS } from "./pets";

let serial = 0;
const day = (d: number, hour = 8) => new Date(2027, 0, d, hour);
const star = (at: Date, habitId = "morning-teeth", extra: Partial<StarTransaction> = {}): StarTransaction => ({
  id: `t${++serial}`,
  requestedAmount: 1,
  amount: 1,
  type: "ADD",
  actor: "PARENT",
  createdAt: at.toISOString(),
  ...(habitId ? { reason: habitReason(habitById(habitId)!) } : {}),
  ...extra,
});
const hatched = (count: number): PetRecord[] =>
  Array.from({ length: count }, (_, i) => ({ egg: i + 1, petId: petOfEgg(i + 1).id, hatchedAt: day(1).toISOString() }));

describe("星星蛋", () => {
  it("每隻小寵物都有名字、圖示和英文錄音，蛋的台詞也都有錄音", () => {
    expect(new Set(PETS.map((p) => p.id)).size).toBe(PETS.length);
    for (const pet of PETS) {
      expect(pet.emoji).not.toBe("");
      expect(english).toHaveProperty(`pet-${pet.id}`);
    }
    for (const pool of ["eggGrew", "eggReady", "eggWait", "eggSoon", "eggSleep", "eggCrack", "petHello"] as const)
      for (const line of linesOf(pool)) expect(english).toHaveProperty(line.id);
  });

  it("一天做幾個好習慣都只算一天；一般加星、被復原的不算", () => {
    const undone = star(day(3));
    const days = habitDays([
      star(day(1)),
      star(day(1, 20), "night-teeth"),
      star(day(2), ""),
      undone,
      { ...star(day(3)), id: "u", type: "UNDO", amount: -1, requestedAmount: -1, reversesTransactionId: undone.id },
      star(day(4)),
    ]);
    expect(days).toEqual(["2027-01-01", "2027-01-04"]);
  });

  it("沒做的日子不會倒退，蛋只是停著等", () => {
    const state = eggState([star(day(1)), star(day(9))], [], day(20));
    expect(state).toMatchObject({ egg: 1, grown: 2, ready: false, grewToday: false });
  });

  it(`做滿 ${EGG_DAYS} 天就能孵，今天做過會知道`, () => {
    const stars = Array.from({ length: EGG_DAYS }, (_, i) => star(day(i + 1)));
    expect(eggState(stars, [], day(EGG_DAYS, 21))).toMatchObject({ grown: EGG_DAYS, ready: true, grewToday: true, pet: PETS[0] });
  });

  it("孵出來以後換下一顆蛋；長滿後多做的日子留給下一顆", () => {
    const stars = Array.from({ length: EGG_DAYS + 2 }, (_, i) => star(day(i + 1)));
    expect(eggState(stars, [], day(30))).toMatchObject({ egg: 1, grown: EGG_DAYS, ready: true });
    expect(eggState(stars, hatched(1), day(30))).toMatchObject({ egg: 2, grown: 2, ready: false, pet: PETS[1] });
  });

  it("小寵物照順序孵，全部孵完再從頭開始", () => {
    expect(petOfEgg(1)).toBe(PETS[0]);
    expect(petOfEgg(PETS.length + 1)).toBe(PETS[0]);
    expect(newestPets(hatched(4), 2).map((p) => p.egg)).toEqual([4, 3]);
  });
});
