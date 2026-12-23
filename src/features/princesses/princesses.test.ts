import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import type { PrincessRecord } from "../../shared/types/game";
import {
  companionOf, companionsOf, DRESS_UP, PRINCESS_TALK, DRESSES, dressLine, dressUpLine, helloLine, PRINCESS_CHAT, PRINCESSES, princessProgress,
} from "./princesses";
import type { SeasonId } from "../season/seasons";
import { dressesOf, seasonsVisited, QUEST_DRESS, QUEST_RIBBONS, QUEST_STEPS, questOf, questQuestions, QUESTS, questStatus, sewing } from "./quests";

const today = new Date(2026, 11, 16, 9);
const yesterday = new Date(2026, 11, 15, 9);
const came = (princessId: string, at: Date, pickedAt = at): PrincessRecord => ({
  princessId, dressId: "apple", arrivedAt: at.toISOString(), pickedAt: pickedAt.toISOString(),
});

describe("公主", () => {
  it("白雪公主一開始就來，其他人要星星夠", () => {
    expect(princessProgress(0, [], today).knocking?.id).toBe("snow-white");
    const rows = [came("snow-white", yesterday)];
    expect(princessProgress(20, rows, today)).toMatchObject({ next: { id: "cinderella" }, remaining: 5 });
    expect(princessProgress(25, rows, today).knocking?.id).toBe("cinderella");
  });

  it("星星再多，一天也只來一位", () => {
    const progress = princessProgress(500, [came("snow-white", today)], today);
    expect(progress.knocking).toBeUndefined();
    expect(progress.remaining).toBe(0);
  });

  it("全部都來了就沒有下一位", () => {
    expect(princessProgress(500, PRINCESSES.map((p) => came(p.id, yesterday)), today)).toEqual({});
  });

  it("每位公主都帶洋裝來，最後選的公主跟在身邊", () => {
    expect(PRINCESSES.every((p) => DRESSES.some((d) => d.from === p.id))).toBe(true);
    expect(dressesOf([came("cinderella", today)], []).map((d) => d.id)).toEqual(["snowflake", "gold"]);
    expect(companionOf([])).toBeUndefined();
    expect(companionOf([came("snow-white", yesterday, today), came("cinderella", yesterday)])?.princessId).toBe("snow-white");
    const three = [came("rapunzel", yesterday), came("snow-white", yesterday, today), came("cinderella", yesterday, new Date(2026, 11, 16, 10))];
    expect(companionsOf(three, 2).map((p) => p.princessId)).toEqual(["cinderella", "snow-white"]);
    expect(companionsOf(three, 3)).toHaveLength(3);
    expect(companionsOf([], 2)).toEqual([]);
  });

  it("每位公主都有任務，題目不重複", () => {
    for (const quest of QUESTS) {
      const questions = questQuestions(quest, () => true);
      expect(new Set(questions.map((q) => q.target.picture)).size).toBe(QUEST_STEPS);
      expect(questions.every((q) => q.choices.length === 3)).toBe(true);
    }
  });

  it("每位公主有好幾個任務，每天換一個，三天輪一圈", () => {
    for (const { id } of PRINCESSES) {
      const days = [16, 17, 18, 19].map((day) => questOf(id, new Date(2026, 11, day, 9))!);
      expect(new Set(days.slice(0, 3).map((q) => q.ask.id)).size).toBe(3);
      expect(days[3]).toBe(days[0]);
      expect(questOf(id, new Date(2026, 11, 16, 23, 59))).toBe(days[0]);
    }
    expect(new Set(QUESTS.map((q) => q.ask.id)).size).toBe(QUESTS.length);
  });

  it("每位公主都有自己童話裡的話", () => {
    for (const { id } of PRINCESSES) expect(PRINCESS_TALK[id]?.length, id).toBeGreaterThanOrEqual(3);
  });

  it("換洋裝時一半說洋裝名字，一半說別的話", () => {
    const dress = DRESSES[0]!;
    expect(dressUpLine(dress, 0.2)).toEqual(dressLine(dress));
    expect(dressUpLine(dress, 0.5)).toBe(DRESS_UP[0]);
    expect(dressUpLine(dress, 0.9999)).toBe(DRESS_UP.at(-1));
  });

  it("今天先收集三顆星星才有任務，一天一次，隔天再來", () => {
    expect(questStatus([], 1, today)).toEqual({ state: "stars", remaining: 2 });
    expect(questStatus([], 3, today)).toEqual({ state: "ready" });
    const days = [{ day: "2026-12-16", princessId: "star" }];
    expect(questStatus(days, 9, today)).toEqual({ state: "done" });
    expect(questStatus(days, 9, new Date(2026, 11, 17, 0, 1))).toEqual({ state: "ready" });
  });

  it("緞帶存夠才做好一件洋裝，越後面需要越多", () => {
    const done = (count: number) => Array.from({ length: count }, (_, i) => ({ day: `day-${i}`, princessId: "star" }));
    expect(sewing([])).toMatchObject({ made: [], next: { dress: { id: "red-cape" }, ribbons: 0, needed: 3 } });
    expect(sewing(done(2)).made).toEqual([]);
    expect(dressesOf([], done(3)).map((d) => d.id)).toEqual(["red-cape"]);
    expect(sewing(done(11))).toMatchObject({ next: { ribbons: 2, needed: 4 } });
    expect(sewing(done(41)).next).toMatchObject({ dress: { id: "school" }, ribbons: 5, needed: 6 });
    expect(sewing(done(42)).next).toBeUndefined();
  });

  it("節日洋裝在節日期間直接送，之後留在衣櫥；以前用緞帶做好的照樣保留", () => {
    const has = (id: string, seasons: Set<SeasonId>, ribbons = 0) =>
      dressesOf([], Array.from({ length: ribbons }, (_, i) => ({ day: `d${i}`, princessId: "star" })), seasons).some((d) => d.id === id);
    const star = (at: Date) => ({ createdAt: at.toISOString() });
    expect(seasonsVisited([], new Date(2026, 11, 23, 9))).toEqual(new Set(["christmas"]));
    expect(seasonsVisited([star(new Date(2026, 11, 20, 9))], new Date(2027, 2, 1, 9))).toEqual(new Set(["christmas"]));
    expect(seasonsVisited([star(new Date(2026, 10, 20, 9))], new Date(2027, 2, 1, 9)).size).toBe(0);
    expect(has("christmas", new Set(["christmas"]))).toBe(true);
    expect(has("halloween", new Set(["christmas"]))).toBe(false);
    expect(has("christmas", new Set())).toBe(false);
    expect(has("christmas", new Set(), 48)).toBe(true);
    expect(has("halloween", new Set(), 53)).toBe(false);
    expect(has("halloween", new Set(), 54)).toBe(true);
  });

  it("畫面上的英文和錄音稿一樣", () => {
    const lines = [...PRINCESSES.map(helloLine), ...DRESSES.map(dressLine), ...PRINCESS_CHAT.map((c) => c.line), ...Object.values(PRINCESS_TALK).flat(), ...QUESTS.map((q) => q.ask), ...DRESS_UP, QUEST_DRESS, ...QUEST_RIBBONS];
    const script = english as Record<string, string>;
    for (const { id, text } of lines) expect(script[id]).toBe(text.split("\n")[0]);
  });
});
