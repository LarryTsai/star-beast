import type { LinePool } from "../../engine/dialogue-engine/lines";
import type { StarTransaction } from "../../shared/types/game";
import { reversedIds } from "../star-system/starRules";
import type { DayPart } from "./dayParts";

/** 什麼時候做；早上的卡在早上排前面，睡前的卡在睡前排前面 */
export type HabitTime = "morning" | "evening" | "any";

export interface Habit {
  id: string;
  emoji: string;
  name: string;
  time: HabitTime;
  /** 做到後精靈說的話 */
  praise: LinePool;
}

export const HABITS: readonly Habit[] = [
  { id: "morning-teeth", emoji: "🪥", name: "早上刷牙", time: "morning", praise: "habitTeeth" },
  { id: "get-dressed", emoji: "👕", name: "自己穿衣服", time: "morning", praise: "habitDressed" },
  { id: "breakfast", emoji: "🥣", name: "好好吃早餐", time: "morning", praise: "habitMeal" },
  { id: "wash-hands", emoji: "🧼", name: "飯前洗手", time: "any", praise: "habitHands" },
  { id: "tidy-toys", emoji: "🧸", name: "收好玩具", time: "any", praise: "habitToys" },
  { id: "shoes", emoji: "👟", name: "自己穿鞋子", time: "any", praise: "habitShoes" },
  { id: "veggies", emoji: "🥦", name: "吃青菜", time: "any", praise: "habitMeal" },
  { id: "help-out", emoji: "🧹", name: "幫忙做家事", time: "any", praise: "habitHelp" },
  { id: "say-thanks", emoji: "🙏", name: "說謝謝", time: "any", praise: "habitThanks" },
  { id: "bath", emoji: "🛁", name: "洗澡", time: "evening", praise: "habitBath" },
  { id: "night-teeth", emoji: "🪥", name: "睡前刷牙", time: "evening", praise: "habitTeeth" },
  { id: "potty", emoji: "🚽", name: "睡前上廁所", time: "evening", praise: "habitPotty" },
  { id: "bed-on-time", emoji: "🛏️", name: "準時上床", time: "evening", praise: "habitBed" },
];

/** 卡片太多孩子記不住，也排不進一個畫面 */
export const HABIT_LIMIT = 8;

export const habitById = (id: string) => HABITS.find((habit) => habit.id === id);

/** 星星紀錄裡的原因；家長在紀錄頁看得懂，也用來判斷今天做過哪些 */
export const habitReason = (habit: Habit) => `好習慣：${habit.name}`;

export const habitOfReason = (reason: string | undefined) =>
  reason ? HABITS.find((habit) => habitReason(habit) === reason) : undefined;

/** 家長選的卡片，照目錄的順序；不認得的、重複的不算 */
export function chosenHabits(ids: readonly string[]): Habit[] {
  return HABITS.filter((habit) => ids.includes(habit.id)).slice(0, HABIT_LIMIT);
}

/** 今天已經拿過星星的習慣；被復原的不算，所以家長按錯可以重來 */
export function habitsDoneOn(transactions: readonly StarTransaction[], now: Date): Set<string> {
  const reversed = reversedIds([...transactions]);
  const today = now.toDateString();
  return new Set(
    transactions
      .filter((t) => t.type === "ADD" && !reversed.has(t.id) && new Date(t.createdAt).toDateString() === today)
      .flatMap((t) => habitOfReason(t.reason)?.id ?? []),
  );
}

/** 現在該做的排前面：早上先看早上的，傍晚以後先看睡前的 */
export function habitsInOrder(habits: readonly Habit[], part: DayPart): Habit[] {
  const first: HabitTime = part === "morning" ? "morning" : part === "day" ? "any" : "evening";
  const rank = (habit: Habit) => (habit.time === first ? 0 : habit.time === "any" ? 1 : 2);
  return [...habits].sort((a, b) => rank(a) - rank(b));
}

/** 睡前的卡都做完了，小星獸可以說晚安；沒有選睡前的卡時不算 */
export function readyForBed(habits: readonly Habit[], done: ReadonlySet<string>): boolean {
  const evening = habits.filter((habit) => habit.time === "evening");
  return evening.length > 0 && evening.every((habit) => done.has(habit.id));
}
