import { describe, expect, it } from "vitest";
import lines from "../../../docs/voice-en/lines-en.json";
import { QUESTIONS_PER_GAME } from "./findGame";
import { choicesFor, DRAWN_ANSWER, HIGHEST, isSmall, LOWEST, makeMathGame, mathLines, MOST_CHANGE, MOST_DRAWN, resultOf } from "./mathGame";

const RUNS = 500;

describe("加加減減", () => {
  it("每輪題數正確，題目不重複，加法減法各一半", () => {
    for (let run = 0; run < RUNS; run++) {
      const game = makeMathGame();
      expect(game).toHaveLength(QUESTIONS_PER_GAME);
      const stories = game.map(({ story }) => `${story!.move}-${story!.start}-${story!.change}`);
      expect(new Set(stories).size).toBe(QUESTIONS_PER_GAME);
      expect(game.filter(({ story }) => story!.move === "add")).toHaveLength(QUESTIONS_PER_GAME / 2);
      expect(game.filter(({ story }) => isSmall(story!)).length).toBeGreaterThanOrEqual(QUESTIONS_PER_GAME / 2);
      // 相鄰兩題用不同的東西
      for (let i = 1; i < game.length; i++) expect(game[i]!.story!.item).not.toBe(game[i - 1]!.story!.item);
    }
  });

  it("答案正確，在 1 到 10 之間，減法不會小於 0", () => {
    for (let run = 0; run < RUNS; run++) {
      for (const { target, choices, story } of makeMathGame()) {
        const { move, start, change } = story!;
        const answer = move === "add" ? start + change : start - change;
        expect(resultOf(story!)).toBe(answer);
        expect(answer).toBeGreaterThanOrEqual(LOWEST);
        expect(answer).toBeLessThanOrEqual(HIGHEST);
        expect(start).toBeGreaterThanOrEqual(LOWEST);
        expect(change).toBeGreaterThanOrEqual(1);
        expect(change).toBeLessThanOrEqual(MOST_CHANGE);
        expect(choices).toContain(target);
        expect(target.picture).toBe(`math-${answer}`);
        const { id } = story!.item;
        // 說的順序和算式一樣：第一組、加或減、第二組、等於幾個
        const said = (line: { parts?: readonly { id: string }[] }) => line.parts!.map((part) => part.id);
        expect(said(target.question)).toEqual([
          `math-count-${id}-${start}`,
          move === "add" ? "math-plus" : "math-minus",
          `math-count-${id}-${change}`,
          `math-ask-${id}`,
        ]);
        expect(said(target.answer)).toEqual(["math-equals", `math-count-${id}-${answer}`]);
      }
    }
  });

  it("三個選項彼此至少差 2，6 和 9 不同時出現，畫或寫的方式一致", () => {
    for (let run = 0; run < RUNS; run++) {
      for (const { choices } of makeMathGame()) {
        expect(choices).toHaveLength(3);
        const numbers = choices.map((c) => Number(c.text));
        for (const n of numbers) {
          expect(n).toBeGreaterThanOrEqual(LOWEST);
          expect(n).toBeLessThanOrEqual(HIGHEST);
        }
        for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.abs(numbers[i]! - numbers[j]!)).toBeGreaterThanOrEqual(2);
        expect(numbers.includes(6) && numbers.includes(9)).toBe(false);
        const drawn = choices.filter((c) => c.count !== undefined);
        expect([0, 3]).toContain(drawn.length);
        for (const c of drawn) expect(c.count).toBe(Number(c.text));
        if (drawn.length) expect(Math.max(...numbers)).toBeLessThanOrEqual(MOST_DRAWN);
        // 答案小的題目一定畫成東西
        const answer = choices.find((c) => c.answer.id)!;
        if (Number(answer.text) <= DRAWN_ANSWER) expect(drawn).toHaveLength(3);
      }
    }
  });

  it("每個答案都配得出兩個選項", () => {
    for (let answer = LOWEST; answer <= HIGHEST; answer++) {
      for (let run = 0; run < 50; run++) {
        const numbers = choicesFor(answer);
        expect(numbers).toContain(answer);
        expect(new Set(numbers).size).toBe(3);
        if (answer <= DRAWN_ANSWER) {
          const small = choicesFor(answer, MOST_DRAWN);
          expect(small).toContain(answer);
          expect(new Set(small).size).toBe(3);
          expect(Math.max(...small)).toBeLessThanOrEqual(MOST_DRAWN);
        }
      }
    }
  });

  it("一個用單數，很多個用複數", () => {
    const said = new Map(mathLines().map(({ id, text }) => [id, text]));
    expect(said.get("math-count-apple-1")).toBe("One apple");
    expect(said.get("math-count-apple-2")).toBe("Two apples");
    expect(said.get("math-count-fish-3")).toBe("Three fish");
  });

  it("每一段都有英文錄音台詞", () => {
    const recorded: Record<string, string> = lines;
    for (const line of mathLines()) expect(recorded[line.id], line.id).toBe(line.text);
  });
});
