import { describe, expect, it } from "vitest";
import { DEFAULT_NUMBER_RANGE, NUMBER_HIGHEST, NUMBER_LOWEST, NUMBER_SPAN } from "../../shared/constants/defaults";
import { QUESTIONS_PER_GAME } from "./findGame";
import { confusing, makeNumberGame, numberChoices, numbersToAsk, numberWords } from "./numberGame";

/** 家長可以設定的範圍，挑幾種寬窄 */
const RANGES = (() => {
  const ranges = [];
  for (let from = NUMBER_LOWEST; from <= NUMBER_HIGHEST - NUMBER_SPAN; from++) {
    for (const to of new Set([from + NUMBER_SPAN, from + NUMBER_SPAN + 1, Math.min(from + 9, NUMBER_HIGHEST), NUMBER_HIGHEST])) {
      ranges.push({ from, to });
    }
  }
  return ranges;
})();

describe("聽數字", () => {
  it("英文唸法和錄音一樣", () => {
    expect([1, 14, 20, 21, 99, 100].map(numberWords)).toEqual(["One", "Fourteen", "Twenty", "Twenty-one", "Ninety-nine", "One hundred"]);
  });

  it("容易搞混的數字", () => {
    for (const [a, b] of [[13, 30], [14, 40], [19, 90], [12, 21], [46, 64], [6, 9], [16, 91], [68, 89], [7, 8]]) {
      expect(confusing(a!, b!), `${a} ${b}`).toBe(true);
      expect(confusing(b!, a!), `${b} ${a}`).toBe(true);
    }
    for (const [a, b] of [[14, 16], [12, 20], [3, 30], [6, 8], [25, 35]]) expect(confusing(a!, b!), `${a} ${b}`).toBe(false);
  });

  it("每種範圍、每個答案都配得出三個不會搞混的選項", () => {
    for (const range of RANGES) {
      for (let answer = range.from; answer <= range.to; answer++) {
        const numbers = numberChoices(answer, range);
        expect(numbers, `${range.from}-${range.to}: ${answer}`).toHaveLength(3);
        expect(numbers).toContain(answer);
        for (const n of numbers) {
          expect(n).toBeGreaterThanOrEqual(range.from);
          expect(n).toBeLessThanOrEqual(range.to);
        }
        for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(confusing(numbers[i]!, numbers[j]!)).toBe(false);
      }
    }
  });

  it("範圍夠大時題目不重複，太小時相鄰兩題也不一樣", () => {
    for (const range of RANGES) {
      for (let run = 0; run < 5; run++) {
        const asked = numbersToAsk(range);
        expect(asked).toHaveLength(QUESTIONS_PER_GAME);
        for (const n of asked) expect(n >= range.from && n <= range.to).toBe(true);
        for (let i = 1; i < asked.length; i++) expect(asked[i]).not.toBe(asked[i - 1]);
        if (range.to - range.from + 1 >= QUESTIONS_PER_GAME) expect(new Set(asked).size).toBe(QUESTIONS_PER_GAME);
      }
    }
  });

  it("題目唸答案的數字，泡泡不寫出答案，選項是三張數字卡", () => {
    for (let run = 0; run < 100; run++) {
      for (const { target, choices } of makeNumberGame({ from: 1, to: 100 })) {
        const answer = Number(target.text);
        expect(choices).toContain(target);
        expect(new Set(choices.map((c) => c.picture)).size).toBe(3);
        expect(target.question.id).toBe(`number-${answer}`);
        expect(target.question.text).not.toContain(String(answer));
        expect(target.answer.text).toContain(`${numberWords(answer)}!`);
      }
    }
    expect(makeNumberGame(DEFAULT_NUMBER_RANGE).every(({ target }) => Number(target.text) <= 10)).toBe(true);
  });
});
