import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { linesOf } from "../../engine/dialogue-engine/lines";
import { dayNumber, surpriseOn } from "./surprise";

const day = (d: number) => new Date(2027, 0, d, 9);

describe("每天的小驚喜", () => {
  it("每句都有英文錄音", () => {
    for (const pool of ["surpriseHello", "surpriseWord", "dream", "challenge"] as const)
      for (const line of linesOf(pool)) expect(english).toHaveProperty(line.id);
  });

  it("同一天早上和晚上一樣，連續三天三種輪流", () => {
    expect(surpriseOn(new Date(2027, 0, 5, 7), 50)).toEqual(surpriseOn(new Date(2027, 0, 5, 21), 50));
    const kinds = [1, 2, 3].map((d) => surpriseOn(day(d), 50).kind);
    expect(new Set(kinds).size).toBe(3);
    expect(dayNumber(day(2)) - dayNumber(day(1))).toBe(1);
  });

  it("夢和挑戰每一句都會輪到，有對應的圖示", () => {
    for (const kind of ["dream", "challenge"] as const) {
      const seen = new Set<string>();
      for (let d = 1; d <= 120; d++) {
        const s = surpriseOn(day(d), 50);
        if (s.kind !== kind) continue;
        expect(s.emoji).toBeTruthy();
        seen.add(s.line.id);
      }
      expect(seen.size).toBe(linesOf(kind).length);
    }
  });

  it("單字不會超出清單", () => {
    for (let d = 1; d <= 60; d++) {
      const s = surpriseOn(day(d), 7);
      if (s.kind === "word") expect(s.index).toBeLessThan(7);
    }
  });
});
