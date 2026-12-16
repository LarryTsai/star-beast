import { describe, expect, it } from "vitest";
import { dateWords, festivalOn, placeWords, wordsOf } from "./vocabulary";
import WORDS from "./words.json";

const ids = (lines: { id: string }[]) => lines.map((l) => l.id);

describe("英文單字", () => {
  it("語音檔名不重複，而且只有英文小寫、數字和連字號", () => {
    const all = (Object.keys(WORDS) as (keyof typeof WORDS)[]).flatMap((group) => ids(wordsOf(group)));
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(id).toMatch(/^word-[A-Za-z]+-[a-z0-9-]+$/);
  });

  it.each([
    ["2026-12-15", "word-weekday-tuesday", "word-month-december", "word-season-winter"],
    ["2027-03-01", "word-weekday-monday", "word-month-march", "word-season-spring"],
    ["2027-08-31", "word-weekday-tuesday", "word-month-august", "word-season-summer"],
    ["2027-11-30", "word-weekday-tuesday", "word-month-november", "word-season-autumn"],
    ["2027-02-28", "word-weekday-sunday", "word-month-february", "word-season-winter"],
  ])("%s 的星期、月份和季節", (date, ...expected) => {
    expect(ids(dateWords(new Date(`${date}T12:00:00`)))).toEqual(expected);
  });

  it.each([
    ["2026-12-04", undefined],
    ["2026-12-05", "christmas"],
    ["2026-12-25", "christmas"],
    ["2026-12-26", undefined],
    ["2027-02-06", "lunarNewYear"],
    ["2027-02-17", "lantern"],
    ["2027-02-21", undefined],
    ["2027-04-04", "childrensDay"],
    ["2027-06-09", "dragonBoat"],
    ["2027-09-15", "moonFestival"],
    ["2027-10-31", "halloween"],
    ["2040-10-31", "halloween"],
  ])("%s 的節日是 %s", (date, festival) => {
    expect(festivalOn(new Date(`${date}T23:30:00`))).toBe(festival);
  });

  it("節日期間同時教場景和節日的單字", () => {
    const usual = placeWords("sea", new Date("2027-07-15T12:00:00"));
    const christmas = placeWords("sea", new Date("2026-12-15T12:00:00"));
    expect(ids(usual).sort()).toEqual(ids(wordsOf("sea")).sort());
    expect(ids(christmas).sort()).toEqual(ids([...wordsOf("sea"), ...wordsOf("christmas")]).sort());
  });
});
