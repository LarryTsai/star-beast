import type { Festival } from "../../engine/audio-engine/effects";
import { festivalPeriods } from "../vocabulary/vocabulary";
import { SEASONS, type SeasonId } from "./seasons";

export const FESTIVAL_NAMES: Record<Festival, string> = {
  lunarNewYear: "春節",
  lantern: "元宵節",
  childrensDay: "兒童節",
  dragonBoat: "端午節",
  moonFestival: "中秋節",
  halloween: "萬聖節",
  christmas: "聖誕節",
};

export interface FestivalDates {
  festival: Festival;
  from: Date;
  to: Date;
  /** 今天在期間內 */
  now: boolean;
  /** 有節日背景和換裝的期間，比教單字的期間長 */
  dressUp?: SeasonId;
}

const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** 單字和換裝兩個期間合在一起，給家長看「這段時間會有活動」 */
function periodsOf(year: number) {
  return festivalPeriods(year).map(({ festival, from, to }) => {
    const season = SEASONS.find((s) => s.id === festival);
    if (!season) return { festival, from, to };
    const at = (monthDay: string) => {
      const [month, day] = monthDay.split("-").map(Number) as [number, number];
      return new Date(year, month - 1, day);
    };
    const start = at(season.from);
    const end = at(season.to);
    return { festival, from: start < from ? start : from, to: end > to ? end : to, dressUp: season.id };
  });
}

/** 從今天起一年內的節日，依開始日期排；正在進行的排最前面。查不到農曆日期的年份不會列出農曆節日 */
export function festivalCalendar(today: Date): FestivalDates[] {
  const day = midnight(today);
  const year = today.getFullYear();
  const next = new Map(periodsOf(year + 1).map((p) => [p.festival, p]));
  return periodsOf(year)
    .map((p) => (p.to < day ? next.get(p.festival) : p))
    .concat(periodsOf(year + 1).filter((p) => !periodsOf(year).some((q) => q.festival === p.festival)))
    .flatMap((p) => (p ? [{ ...p, now: p.from <= day && day <= p.to }] : []))
    .sort((a, b) => a.from.getTime() - b.from.getTime());
}
