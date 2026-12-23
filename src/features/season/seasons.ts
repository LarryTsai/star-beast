import type { Festival } from "../../engine/audio-engine/effects";
import { festivalOn, lunarDates } from "../vocabulary/vocabulary";

export type SeasonId = "christmas" | "halloween" | "lunarNewYear";

export interface SeasonPeriod {
  id: SeasonId;
  /** 當地日期的午夜，頭尾都算 */
  from: Date;
  to: Date;
}

/** 固定日期的節日；月-日，頭尾都算，不支援跨年。要改日期只改這裡 */
const FIXED: readonly { id: SeasonId; from: string; to: string }[] = [
  { id: "halloween", from: "10-15", to: "10-31" },
  { id: "christmas", from: "12-01", to: "12-26" },
];

/** 春節從除夕前一週開始，到元宵節為止 */
const NEW_YEAR_BEFORE = 7;

/** 這一年有節日裝扮的期間；查不到農曆日期的年份沒有春節 */
export function seasonPeriods(year: number): SeasonPeriod[] {
  const day = (monthDay: string, shift = 0) => {
    const [month, date] = monthDay.split("-").map(Number) as [number, number];
    return new Date(year, month - 1, date + shift);
  };
  const lunar = lunarDates(year);
  const newYear: SeasonPeriod[] = lunar
    ? [{ id: "lunarNewYear", from: day(lunar.newYear, -NEW_YEAR_BEFORE), to: day(lunar.lantern) }]
    : [];
  return [...newYear, ...FIXED.map(({ id, from, to }) => ({ id, from: day(from), to: day(to) }))];
}

/** 依裝置當地日期判斷，不是節日時回傳 undefined */
export function seasonOn(date: Date): SeasonId | undefined {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return seasonPeriods(date.getFullYear()).find(({ from, to }) => from <= today && today <= to)?.id;
}

/** 節日期間首頁的音樂；有節日背景時日期和背景一致，其他節日用教單字的日期。春節期間的最後幾天換元宵節的曲子 */
export function festivalMusicOn(date: Date): Festival | undefined {
  const season = seasonOn(date);
  if (season === "lunarNewYear") return festivalOn(date) ?? season;
  return season ?? festivalOn(date);
}
