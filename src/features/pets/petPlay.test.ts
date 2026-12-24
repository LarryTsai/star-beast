import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { linesOf } from "../../engine/dialogue-engine/lines";
import { wordsOf } from "../vocabulary/vocabulary";
import { eatLine, favoriteOf, foodChoices, FOODS, PET_GAMES, refuseLine } from "./petPlay";
import { PETS } from "./pets";

describe("和小寵物玩", () => {
  it("每隻小寵物都有最愛吃的東西", () => {
    for (const { id } of PETS) expect(favoriteOf(id), id).toBeDefined();
  });

  it("三樣裡面一定有最愛的，而且不重複", () => {
    for (const { id } of PETS) {
      for (let run = 0; run < 50; run++) {
        const choices = foodChoices(id);
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(favoriteOf(id));
      }
    }
  });

  it("食物都是學過的單字", () => {
    const words = (["garden", "forest", "sea"] as const).flatMap(wordsOf).map(({ id }) => id.split("-").pop());
    for (const { id } of FOODS) expect(words).toContain(id);
  });

  it("每句話都有英文錄音台詞", () => {
    const said = [...FOODS.flatMap((food) => [eatLine(food), refuseLine(food)]), ...PET_GAMES.map(({ line }) => line), ...linesOf("petPat")];
    for (const { id } of said) expect(english).toHaveProperty(id);
  });
});
