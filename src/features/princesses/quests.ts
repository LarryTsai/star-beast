import type { Line } from "../../engine/dialogue-engine/lines";
import type { PrincessRecord, QuestDay } from "../../shared/types/game";
import { makeGame, type Question } from "../vocabulary/findGame";
import { TOPICS, topicThings } from "../vocabulary/topics";
import type { Thing } from "../vocabulary/vocabulary";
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

const quest = (princessId: string, topicId: string, goal: string, en: string, zh: string): Quest => ({
  princessId,
  topicId,
  goal,
  ask: { id: `quest-ask-${princessId}`, text: `${en}\n${zh}` },
});

export const QUESTS: readonly Quest[] = [
  quest("snow-white", "food", "🏡", "Can you help me find food for the dwarfs?", "可以幫我找小矮人的食物嗎？"),
  quest("cinderella", "clothes", "🏰", "Can you help me get ready for the ball?", "可以幫我準備參加舞會嗎？"),
  quest("rapunzel", "colors", "🗼", "Find the colors and climb the tower!", "找出顏色，一起爬上高塔！"),
  quest("sleeping-beauty", "animals", "🌳", "Can you help me wake up the animals?", "可以幫我叫醒動物們嗎？"),
  quest("mermaid", "sea", "🏝️", "Can you help me find my sea friends?", "可以幫我找海裡的朋友嗎？"),
  quest("thumbelina", "nature", "🌷", "Can you help me go home to my flower?", "可以陪我回到花朵的家嗎？"),
  quest("kaguya", "space", "🌕", "Can you help me fly to the moon?", "可以幫我飛到月亮上嗎？"),
  quest("star", "shapes", "🌌", "Can you help me put the shapes in the sky?", "可以幫我把形狀放回天空嗎？"),
];

export const questOf = (princessId: string): Quest | undefined => QUESTS.find((q) => q.princessId === princessId);

export const QUEST_DRESS: Line = {
  id: "quest-thanks-1",
  text: "Thank you for helping me! This dress is for you!\n謝謝你幫我！這件洋裝送給你！",
};
export const QUEST_RIBBON: Line = { id: "quest-thanks-2", text: "Here is a magic ribbon! See you tomorrow!\n送你一條魔法緞帶！明天見！" };

/** 出題；canShow 由畫面決定哪些東西畫得出來 */
export function questQuestions(quest: Quest, canShow: (thing: Thing) => boolean): Question[] {
  const topic = TOPICS.find(({ id }) => id === quest.topicId);
  return makeGame(topicThings(topic).filter(canShow)).slice(0, QUEST_STEPS);
}

/** 存幾條緞帶可以做第 index 件洋裝；一開始快一點看到成果，之後越來越久 */
const ribbonsFor = (index: number): number => 3 + Math.floor(index / 3);
const HANDMADE = DRESSES.filter((dress) => dress.from === undefined);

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

/** 已經來的公主帶來的，加上用緞帶做好的 */
export function dressesOf(records: readonly PrincessRecord[], days: readonly QuestDay[]): Dress[] {
  const { made } = sewing(days);
  return DRESSES.filter((dress) => made.includes(dress) || records.some((r) => r.princessId === dress.from));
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
