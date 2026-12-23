import type { Line } from "../../engine/dialogue-engine/lines";
import type { PrincessRecord, QuestDay } from "../../shared/types/game";
import { makeGame, type Question } from "../vocabulary/findGame";
import { TOPICS, topicThings } from "../vocabulary/topics";
import type { Thing } from "../vocabulary/vocabulary";
import { seasonOn, type SeasonId } from "../season/seasons";
import { DRESSES, type Dress } from "./princesses";

/** 一次任務要答對幾題；答錯的那題最後會再問一次 */
export const QUEST_STEPS = 5;

/** 每位公主用自己的故事請孩子幫忙；題目來自「猜猜看」的一個分類 */
export interface Quest {
  princessId: string;
  topicId: string;
  /** 每答對一題，公主就離這裡近一點 */
  goal: string;
  ask: Line;
}

/** 每位公主的第一個任務語音檔名是 quest-ask-公主，之後的加上序號 */
const quest = (princessId: string, topicId: string, goal: string, en: string, zh: string, number = 1): Quest => ({
  princessId,
  topicId,
  goal,
  ask: { id: `quest-ask-${princessId}${number > 1 ? `-${number}` : ""}`, text: `${en}\n${zh}` },
});

/** 每位公主有幾個任務，每天輪一個；新任務加在該公主的最後面 */
export const QUESTS: readonly Quest[] = [
  quest("snow-white", "food", "🏡", "Can you help me find food for the dwarfs?", "可以幫我找小矮人的食物嗎？"),
  quest("snow-white", "animals", "🌲", "Can you help me find my forest friends?", "可以幫我找森林裡的朋友嗎？", 2),
  quest("snow-white", "things", "🏡", "Can you help me tidy up the dwarfs' house?", "可以幫我整理小矮人的家嗎？", 3),
  quest("cinderella", "clothes", "🏰", "Can you help me get ready for the ball?", "可以幫我準備參加舞會嗎？"),
  quest("cinderella", "vehicles", "🏰", "Can you help me find a ride to the ball?", "可以幫我找車子去舞會嗎？", 2),
  quest("cinderella", "people", "🏰", "Can you help me find the guests for the ball?", "可以幫我找來參加舞會的客人嗎？", 3),
  quest("rapunzel", "colors", "🗼", "Find the colors and climb the tower!", "找出顏色，一起爬上高塔！"),
  quest("rapunzel", "letters", "🗼", "Find the letters and climb the tower!", "找出字母，一起爬上高塔！", 2),
  quest("rapunzel", "digits", "🗼", "Find the numbers and climb the tower!", "找出數字，一起爬上高塔！", 3),
  quest("sleeping-beauty", "animals", "🌳", "Can you help me wake up the animals?", "可以幫我叫醒動物們嗎？"),
  quest("sleeping-beauty", "body", "🌳", "Let's wake up and stretch our bodies!", "我們起床伸伸懶腰吧！", 2),
  quest("sleeping-beauty", "feelings", "🌳", "Can you help me see how everyone feels?", "可以幫我看看大家的心情嗎？", 3),
  quest("mermaid", "sea", "🏝️", "Can you help me find my sea friends?", "可以幫我找海裡的朋友嗎？"),
  quest("mermaid", "counting", "🏝️", "Can you help me count my treasures?", "可以幫我數一數我的寶物嗎？", 2),
  quest("mermaid", "food", "🏝️", "Can you help me make a picnic on the beach?", "可以幫我準備海邊野餐嗎？", 3),
  quest("thumbelina", "nature", "🌷", "Can you help me go home to my flower?", "可以陪我回到花朵的家嗎？"),
  quest("thumbelina", "animals", "🌷", "Can you help me find my garden friends?", "可以幫我找花園裡的朋友嗎？", 2),
  quest("thumbelina", "playthings", "🌷", "Can you help me find toys for my tiny house?", "可以幫我找玩具放進小小的家嗎？", 3),
  quest("kaguya", "space", "🌕", "Can you help me fly to the moon?", "可以幫我飛到月亮上嗎？"),
  quest("kaguya", "letters", "🌕", "Can you help me write a letter to the moon?", "可以幫我寫一封信給月亮嗎？", 2),
  quest("kaguya", "digits", "🌕", "Let's count the numbers and fly to the moon!", "我們一起找數字，飛到月亮上！", 3),
  quest("star", "shapes", "🌌", "Can you help me put the shapes in the sky?", "可以幫我把形狀放回天空嗎？"),
  quest("star", "counting", "🌌", "Can you help me count the stars?", "可以幫我數星星嗎？", 2),
  quest("star", "colors", "🌈", "Can you help me paint a rainbow in the sky?", "可以幫我在天空畫一道彩虹嗎？", 3),
];

const dayNumber = (now: Date): number => Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);

/** 今天這位公主要請孩子幫什麼忙；每天換一個 */
export function questOf(princessId: string, now: Date = new Date()): Quest | undefined {
  const mine = QUESTS.filter((q) => q.princessId === princessId);
  return mine[dayNumber(now) % mine.length];
}

export const QUEST_DRESS: Line = {
  id: "quest-thanks-1",
  text: "Thank you for helping me! This dress is for you!\n謝謝你幫我！這件洋裝送給你！",
};
export const QUEST_RIBBON: Line = { id: "quest-thanks-2", text: "Here is a magic ribbon! See you tomorrow!\n送你一條魔法緞帶！明天見！" };
/** 送緞帶時輪流說的話；新的加在最後面 */
export const QUEST_RIBBONS: readonly Line[] = [
  QUEST_RIBBON,
  { id: "quest-thanks-3", text: "You are a great helper! Here is a ribbon for you!\n你是很棒的小幫手！這條緞帶送給你！" },
  { id: "quest-thanks-4", text: "We did it together! Take this pretty ribbon!\n我們一起做到了！送你一條漂亮的緞帶！" },
  { id: "quest-thanks-5", text: "Thank you, my friend! A shiny ribbon for you!\n謝謝你，我的朋友！送你一條亮晶晶的緞帶！" },
  { id: "quest-thanks-6", text: "You were so kind to help me! Here is a ribbon!\n謝謝你這麼溫柔地幫我！緞帶給你！" },
];

/** 出題；canShow 由畫面決定哪些東西畫得出來 */
export function questQuestions(quest: Quest, canShow: (thing: Thing) => boolean): Question[] {
  const topic = TOPICS.find(({ id }) => id === quest.topicId);
  return makeGame(topicThings(topic).filter(canShow)).slice(0, QUEST_STEPS);
}

/** 存幾條緞帶可以做第 index 件洋裝；一開始快一點看到成果，之後越來越久 */
const ribbonsFor = (index: number): number => 3 + Math.floor(index / 3);
const HANDMADE = DRESSES.filter((dress) => dress.from === undefined && dress.season === undefined);
const RIBBONS_FOR_ALL = HANDMADE.reduce((sum, _, index) => sum + ribbonsFor(index), 0);
/** 節日洋裝以前排在緞帶洋裝最後面；已經用緞帶做好的孩子照樣保留 */
const SEWN_BEFORE: readonly (readonly [dressId: string, ribbons: number])[] = [
  ["christmas", RIBBONS_FOR_ALL + ribbonsFor(HANDMADE.length)],
  ["halloween", RIBBONS_FOR_ALL + ribbonsFor(HANDMADE.length) + ribbonsFor(HANDMADE.length + 1)],
];

/** 孩子在哪些節日期間來玩過（那天有拿到星星），加上今天正在過的節日 */
export function seasonsVisited(transactions: readonly { createdAt: string }[], now: Date): Set<SeasonId> {
  const seen = new Set<SeasonId>();
  const today = seasonOn(now);
  if (today) seen.add(today);
  for (const { createdAt } of transactions) {
    const season = seasonOn(new Date(createdAt));
    if (season) seen.add(season);
  }
  return seen;
}

export interface Sewing {
  /** 已經做好的洋裝 */
  made: Dress[];
  /** 正在做的洋裝；全部做好就沒有 */
  next?: { dress: Dress; ribbons: number; needed: number };
}

export function sewing(days: readonly QuestDay[]): Sewing {
  let ribbons = days.length;
  for (const [index, dress] of HANDMADE.entries()) {
    const needed = ribbonsFor(index);
    if (ribbons < needed) return { made: HANDMADE.slice(0, index), next: { dress, ribbons, needed } };
    ribbons -= needed;
  }
  return { made: HANDMADE };
}

/** 已經來的公主帶來的、用緞帶做好的，加上節日送的 */
export function dressesOf(
  records: readonly PrincessRecord[],
  days: readonly QuestDay[],
  seasons: ReadonlySet<SeasonId> = new Set(),
): Dress[] {
  const { made } = sewing(days);
  const sewnBefore = (id: string) => SEWN_BEFORE.some(([dressId, ribbons]) => dressId === id && days.length >= ribbons);
  return DRESSES.filter(
    (dress) =>
      made.includes(dress) ||
      records.some((r) => r.princessId === dress.from) ||
      (dress.season !== undefined && (seasons.has(dress.season) || sewnBefore(dress.id))),
  );
}

/** 今天先靠好表現收集這麼多星星，公主才會請孩子幫忙 */
export const QUEST_STARS = 3;

export const dayOf = (now: Date): string =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

export type QuestStatus = { state: "ready" | "done" } | { state: "stars"; remaining: number };

/** 一天只有一次任務 */
export function questStatus(days: readonly QuestDay[], starsToday: number, now: Date): QuestStatus {
  if (days.some(({ day }) => day === dayOf(now))) return { state: "done" };
  const remaining = QUEST_STARS - starsToday;
  return remaining > 0 ? { state: "stars", remaining } : { state: "ready" };
}
