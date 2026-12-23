import { expect, it } from "vitest";
import { festivalCalendar } from "./calendar";

const names = (today: Date) => festivalCalendar(today).map((f) => `${f.festival}${f.now ? "*" : ""}`);

it("家長看到一年內的節日，正在進行的排第一個", () => {
  const list = festivalCalendar(new Date(2026, 11, 23));
  expect(list[0]).toMatchObject({ festival: "christmas", now: true, dressUp: "christmas" });
  // 聖誕節換裝從 12/1 開始，比教單字早
  expect(list[0]!.from).toEqual(new Date(2026, 11, 1));
  expect(list[0]!.to).toEqual(new Date(2026, 11, 26));
  expect(names(new Date(2026, 11, 23))).toEqual([
    "christmas*", "lunarNewYear", "lantern", "childrensDay", "dragonBoat", "moonFestival", "halloween",
  ]);
});

it("節日過了就換成明年的日期", () => {
  const list = festivalCalendar(new Date(2027, 0, 5));
  expect(list[0]).toMatchObject({ festival: "lunarNewYear", now: false });
  expect(list.at(-1)).toMatchObject({ festival: "christmas" });
  expect(list.at(-1)!.from.getFullYear()).toBe(2027);
  expect(names(new Date(2027, 1, 20))).toContain("lantern*");
});
