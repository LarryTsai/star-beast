import type { DayClock } from "../../shared/types/game";

/**
 * 小星獸的一天，跟著家長設定的起床和睡覺時間走：
 * 早上打招呼、白天玩、傍晚、睡前半小時開始想睡、睡覺時間到了就去睡。
 */
export type DayPart = "morning" | "day" | "evening" | "bedtime" | "night";

/** 睡前多久開始打哈欠、提醒刷牙 */
export const BEDTIME_SOON_MINUTES = 30;
/** 起床後多久算早上 */
const MORNING_MINUTES = 4 * 60;
const EVENING_FROM = 17 * 60;

export const minutesOf = (now: Date) => now.getHours() * 60 + now.getMinutes();

export function dayPartOf(now: Date, clock: DayClock): DayPart {
  const minutes = minutesOf(now);
  if (minutes >= clock.sleep || minutes < clock.wake) return "night";
  if (minutes >= clock.sleep - BEDTIME_SOON_MINUTES) return "bedtime";
  if (minutes < clock.wake + MORNING_MINUTES) return "morning";
  if (minutes >= EVENING_FROM) return "evening";
  return "day";
}

/** 例如 1230 → 「20:30」 */
export function clockText(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
}
