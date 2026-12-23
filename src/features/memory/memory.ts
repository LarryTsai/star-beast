import type { LinePool } from "../../engine/dialogue-engine/lines";
import type { GameData } from "../../storage/backup";
import { habitOfReason } from "../habits/habits";
import { dayOf } from "../princesses/quests";
import { reversedIds } from "../star-system/starRules";

/** 昨天這麼多星星以上，算「拿到好多星星」 */
export const MANY_STARS = 5;

type Memory = Pick<GameData, "transactions" | "evolutions" | "pets" | "princesses" | "questDays" | "room">;

/**
 * 每天第一次打開時，小星獸先提一件昨天的事，讓孩子覺得牠記得自己。
 * 只說開心的事；好幾天沒來時說「好想你」，不責怪。什麼都沒有時不說。
 */
export function memoryOf(data: Memory, now: Date): LinePool | undefined {
  const yesterday = dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const today = dayOf(now);
  const on = (at: string | undefined) => at !== undefined && dayOf(new Date(at)) === yesterday;

  const reversed = reversedIds([...data.transactions]);
  const added = data.transactions.filter((t) => t.type === "ADD" && !reversed.has(t.id));
  const starsYesterday = added.filter((t) => on(t.createdAt)).reduce((sum, t) => sum + t.amount, 0);

  if (data.evolutions.some((e) => on(e.chosenAt))) return "memoryEvolved";
  if (data.pets.some((p) => on(p.hatchedAt))) return "memoryPet";
  if (data.princesses.some((p) => on(p.arrivedAt))) return "memoryPrincess";
  if (data.questDays.some((q) => q.day === yesterday)) return "memoryQuest";
  if (data.room.some((r) => on(r.openedAt))) return "memoryToy";
  if (added.some((t) => on(t.createdAt) && habitOfReason(t.reason))) return "memoryHabit";
  if (starsYesterday >= MANY_STARS) return "memoryStars";
  if (starsYesterday > 0) return "memoryPlayed";

  // 昨天沒來：以前來過，而且今天還沒拿過星星，才說好想你
  const before = data.transactions.some((t) => dayOf(new Date(t.createdAt)) < yesterday);
  const todayAlready = data.transactions.some((t) => dayOf(new Date(t.createdAt)) === today);
  return before && !todayAlready ? "memoryMissed" : undefined;
}
