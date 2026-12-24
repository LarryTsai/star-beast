import type { Festival } from "../../engine/audio-engine/effects";
import type { Line } from "../../engine/dialogue-engine/lines";
import words from "./words.json";

/** 有單字可學的場景，和房間背景同名 */
export type WordPlace = "bedroom" | "garden" | "space" | "forest" | "sea" | Festival;
export type WordGroup = keyof typeof words;

interface Word {
  en: string;
  zh: string;
  say: string;
  /** 「找找看」的問句；畫得出來的單字才有 */
  ask?: string;
  /** 圖還沒畫好時先代替的表情符號 */
  emoji?: string;
  /** 以下四種由程式直接畫：色塊、形狀（100×100 的路徑）、幾個東西、數字或字母 */
  color?: string;
  shape?: string;
  count?: number;
  text?: string;
  /** 圖檔名；省略時用英文。顏色的 Orange 和水果的 Orange 才不會混在一起 */
  picture?: string;
}
const WORDS: Record<WordGroup, Word[]> = words;
const slugOf = (word: Word) => word.en.toLowerCase().replaceAll(" ", "-");

/** 單字的語音檔名是「word-分類-英文」，例如 word-sea-crab；改了 words.json 要重跑 make-voice.py */
export const wordsOf = (group: WordGroup): Line[] =>
  WORDS[group].map((word) => ({
    id: `word-${group}-${slugOf(word)}`,
    text: `${word.en} ${word.zh}\n${word.say}`,
  }));

/** 農曆節日每年的國曆日期：[春節, 元宵, 端午, 中秋]；各平台的農曆換算不完全可靠，所以直接列出 */
const LUNAR_DATES: Record<number, [string, string, string, string]> = {
  2027: ["02-06", "02-20", "06-09", "09-15"],
  2028: ["01-26", "02-09", "05-28", "10-03"],
  2029: ["02-13", "02-27", "06-16", "09-22"],
  2030: ["02-03", "02-17", "06-05", "09-12"],
  2031: ["01-23", "02-06", "06-24", "10-01"],
};

/** 這一年農曆節日的國曆日期（月-日）；表裡沒有的年份回傳 undefined */
export function lunarDates(year: number) {
  const dates = LUNAR_DATES[year];
  if (!dates) return undefined;
  const [newYear, lantern, dragonBoat, moon] = dates;
  return { newYear, lantern, dragonBoat, moon };
}

export interface FestivalPeriod {
  festival: Festival;
  /** 當地日期的午夜，頭尾都算 */
  from: Date;
  to: Date;
}

/** 這一年每個節日教單字的期間；查不到農曆日期的年份略過農曆節日。排在前面的優先 */
export function festivalPeriods(year: number): FestivalPeriod[] {
  const [newYear, lantern, dragonBoat, moon] = LUNAR_DATES[year] ?? [];
  const periods: [Festival, string | undefined, number, number][] = [
    ["lantern", lantern, 3, 0],
    ["lunarNewYear", newYear, 7, 10],
    ["childrensDay", "04-04", 3, 0],
    ["dragonBoat", dragonBoat, 6, 0],
    ["moonFestival", moon, 6, 0],
    ["halloween", "10-31", 10, 0],
    ["christmas", "12-25", 20, 0],
  ];
  return periods.flatMap(([festival, date, before, after]) => {
    if (!date) return [];
    const [month, day] = date.split("-").map(Number) as [number, number];
    return [{ festival, from: new Date(year, month - 1, day - before), to: new Date(year, month - 1, day + after) }];
  });
}

/** 節日前幾天就開始教；排在前面的優先，元宵會接在春節後面 */
export function festivalOn(today: Date): Festival | undefined {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return festivalPeriods(today.getFullYear()).find(({ from, to }) => from <= day && day <= to)?.festival;
}

/** 今天星期幾、幾月、什麼季節 */
export function dateWords(today: Date): Line[] {
  const month = today.getMonth();
  // 三到五月是春天，依此類推
  const season = Math.floor(((month + 10) % 12) / 3);
  return [wordsOf("weekday")[today.getDay()]!, wordsOf("month")[month]!, wordsOf("season")[season]!];
}

/** 這個場景要教的單字，順序打散；節日期間加入節日單字 */
export function placeWords(place: WordPlace, today: Date): Line[] {
  return shuffled(groupsOf(place, today).flatMap(wordsOf));
}

/** 場景本身，加上現在的節日 */
export function groupsOf(place: WordPlace, today: Date): WordPlace[] {
  const festival = festivalOn(today);
  return festival && festival !== place ? [place, festival] : [place];
}

export function shuffled<T>(items: readonly T[]): T[] {
  const mixed = [...items];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j]!, mixed[i]!];
  }
  return mixed;
}

/** 「找找看」裡可以指的東西 */
export interface Thing {
  /** 圖檔名，例如 christmas-tree */
  picture: string;
  emoji?: string;
  color?: string;
  shape?: string;
  count?: number;
  /** 數的是什麼，圖檔名；沒有時數星星 */
  counted?: string;
  text?: string;
  group: WordGroup;
  name: string;
  /** 問「在哪裡」；語音檔名是「find-分類-英文」 */
  question: Line;
  /** 答對時唸的單字和短句 */
  answer: Line;
}

/** 心情問的是「誰」，例如「誰好熱？」；其他都問在哪裡 */
function askedInChinese(group: WordGroup, { ask, zh, text }: Word) {
  if (ask?.startsWith("Who ")) return `誰${zh}？`;
  return `${group === "letters" ? `字母 ${text} ` : zh}在哪裡？`;
}

export function thingsOf(group: WordGroup): Thing[] {
  const lines = wordsOf(group);
  return WORDS[group].flatMap((word, index) =>
    word.ask
      ? {
          picture: word.picture ?? slugOf(word),
          emoji: word.emoji,
          color: word.color,
          shape: word.shape,
          count: word.count,
          text: word.text,
          group,
          name: word.zh,
          question: { id: `find-${group}-${slugOf(word)}`, text: `${word.ask}\n${askedInChinese(group, word)}` },
          answer: lines[index]!,
        }
      : [],
  );
}
