import { expect, it } from "vitest";
import { clockText, dayPartOf } from "./dayParts";

const clock = { wake: 7 * 60, sleep: 20 * 60 + 30 };
const at = (hours: number, minutes = 0) => new Date(2026, 11, 23, hours, minutes);

it("小星獸的一天跟著起床和睡覺時間走", () => {
  expect(dayPartOf(at(6, 59), clock)).toBe("night");
  expect(dayPartOf(at(7), clock)).toBe("morning");
  expect(dayPartOf(at(10, 59), clock)).toBe("morning");
  expect(dayPartOf(at(11), clock)).toBe("day");
  expect(dayPartOf(at(17), clock)).toBe("evening");
  expect(dayPartOf(at(19, 59), clock)).toBe("evening");
  // 睡前半小時開始想睡
  expect(dayPartOf(at(20), clock)).toBe("bedtime");
  expect(dayPartOf(at(20, 30), clock)).toBe("night");
  expect(dayPartOf(at(23, 59), clock)).toBe("night");
});

it("晚睡的家庭，傍晚以後才是睡前", () => {
  const late = { wake: 9 * 60, sleep: 22 * 60 };
  expect(dayPartOf(at(8), late)).toBe("night");
  expect(dayPartOf(at(12, 30), late)).toBe("morning");
  expect(dayPartOf(at(21, 29), late)).toBe("evening");
  expect(dayPartOf(at(21, 30), late)).toBe("bedtime");
});

it("時間寫成時鐘的樣子", () => {
  expect(clockText(1230)).toBe("20:30");
  expect(clockText(7 * 60)).toBe("7:00");
});
