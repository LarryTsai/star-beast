import { describe, expect, it } from "vitest";
import { festivalMusicOn, seasonOn } from "./seasons";

describe("節日", () => {
  it.each([
    [10, 14, undefined],
    [10, 15, "halloween"],
    [10, 31, "halloween"],
    [11, 1, undefined],
    [11, 30, undefined],
    [12, 1, "christmas"],
    [12, 26, "christmas"],
    [12, 27, undefined],
    [1, 5, undefined],
  ])("%i 月 %i 日是 %s", (month, day, season) => {
    expect(seasonOn(new Date(2026, month - 1, day))).toBe(season);
    // 當天最後一分鐘仍算同一天
    expect(seasonOn(new Date(2026, month - 1, day, 23, 59))).toBe(season);
  });

  it.each([
    ["2026-12-02", "christmas"],
    ["2026-12-26", "christmas"],
    ["2026-12-27", undefined],
    ["2027-02-06", "lunarNewYear"],
    ["2027-02-20", "lantern"],
    ["2027-04-04", "childrensDay"],
    ["2027-06-09", "dragonBoat"],
    ["2027-09-15", "moonFestival"],
    ["2027-10-15", "halloween"],
  ])("%s 的首頁音樂是 %s", (date, music) => {
    expect(festivalMusicOn(new Date(`${date}T12:00:00`))).toBe(music);
  });
});
