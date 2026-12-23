import { STARTER_CREATURE_ID } from "../shared/constants/defaults";
import type { EvolutionRecord, GameProfile, GameSettings, StarTransaction, UnlockedCreature } from "../shared/types/game";
import { reachedMilestone, reversedIds } from "../features/star-system/starRules";
import type { GameData } from "../storage/backup";

/**
 * 兩台裝置各自玩過後合併成一份。base 是上次同步時兩邊都有的內容，
 * 用來分辨「這邊改過」和「另一邊改過」。紀錄依編號合併，兩台的星星都會保留。
 * 同一項設定兩邊都改過時，localNewer 決定用哪一邊，舊的修改不會蓋掉新的。
 */
export function mergeGames(
  base: GameData,
  local: GameData,
  cloud: GameData,
  now: Date,
  localNewer = false,
): GameData {
  const newer = <T>(mine: T | undefined, theirs: T | undefined) =>
    localNewer ? (mine ?? theirs) : (theirs ?? mine);
  const { transactions, stars } = mergeTransactions(base, local, cloud);
  const settings = mergeSettings(base.settings, local.settings, cloud.settings, localNewer);
  settings.gifts = mergeList(
    base.settings.gifts,
    local.settings.gifts,
    cloud.settings.gifts,
    (g) => g.id,
    newer,
  );
  const evolutions = mergeList(
    base.evolutions,
    local.evolutions,
    cloud.evolutions,
    (e) => e.stage,
    // 兩台都進化過：以先存到雲端的選擇為準
    (mine, theirs) => (theirs?.chosenAt || !mine?.chosenAt ? (theirs ?? mine) : mine),
  ).sort((a, b) => a.stage - b.stage);
  // 兩台加起來才達標時，這裡補上達標紀錄
  const reached = reachedMilestone({ stars, evolutions, settings }, now);
  if (reached) evolutions.push(reached);

  const profile = profileOf(stars, evolutions, cloud.profile);
  return {
    profile,
    settings,
    transactions,
    evolutions,
    unlocked: withCurrent(
      mergeList(base.unlocked, local.unlocked, cloud.unlocked, (u) => u.creatureId),
      profile,
      now,
    ),
    room: mergeList(base.room, local.room, cloud.room, (r) => r.toyId, newer),
    stickers: mergeList(base.stickers, local.stickers, cloud.stickers, (s) => s.picture),
    princesses: mergeList(base.princesses, local.princesses, cloud.princesses, (p) => p.princessId, newer),
    questDays: mergeList(base.questDays, local.questDays, cloud.questDays, (q) => q.day),
    pets: mergeList(base.pets, local.pets, cloud.pets, (p) => String(p.egg)),
  };
}

function mergeTransactions(base: GameData, local: GameData, cloud: GameData) {
  // base 有而雲端沒有的，代表雲端已經整份換掉，不要再加回來
  const known = new Set([...base.transactions, ...cloud.transactions].map((t) => t.id));
  const reversed = reversedIds(cloud.transactions);
  const transactions: StarTransaction[] = [...cloud.transactions];
  let stars = cloud.transactions.reduce((sum, t) => sum + t.amount, 0);
  for (const t of local.transactions) {
    if (known.has(t.id)) continue;
    // 兩台都復原了同一筆，只算一次
    if (t.reversesTransactionId && reversed.has(t.reversesTransactionId)) continue;
    const target = transactions.find((other) => other.id === t.reversesTransactionId);
    const wanted = t.type === "UNDO" && target ? -target.amount : t.requestedAmount;
    // 兩台都扣過時，同樣只扣到 0 為止；|| 0 避免出現 -0
    const amount = Math.max(wanted, -stars) || 0;
    transactions.push({ ...t, amount });
    stars += amount;
    if (t.reversesTransactionId) reversed.add(t.reversesTransactionId);
  }
  return { transactions, stars };
}

function mergeSettings(
  base: GameSettings,
  local: GameSettings,
  cloud: GameSettings,
  localNewer: boolean,
): GameSettings {
  const changed = Object.fromEntries(
    Object.entries(local).filter(([name, value]) => {
      const field = name as keyof GameSettings;
      return !same(value, base[field]) && (localNewer || same(cloud[field], base[field]));
    }),
  );
  return { ...cloud, ...changed };
}

/** 目前型態由最後一次選擇決定，避免兩邊合併後對不起來 */
function profileOf(stars: number, evolutions: EvolutionRecord[], profile: GameProfile): GameProfile {
  const latest = evolutions.findLast((e) => e.chosenCreatureId);
  return {
    ...profile,
    stars,
    currentCreatureId: latest?.chosenCreatureId ?? STARTER_CREATURE_ID,
    evolutionStage: latest?.stage ?? 0,
  };
}

function withCurrent(unlocked: UnlockedCreature[], { currentCreatureId }: GameProfile, now: Date) {
  if (unlocked.some((u) => u.creatureId === currentCreatureId)) return unlocked;
  return [...unlocked, { creatureId: currentCreatureId, unlockedAt: now.toISOString() }];
}

/** 只有一邊改過（含刪除）就用那一邊；兩邊都改過由 settle 決定，預設以雲端為準 */
function mergeList<T>(
  base: T[],
  local: T[],
  cloud: T[],
  idOf: (item: T) => string | number,
  settle: (mine: T | undefined, theirs: T | undefined) => T | undefined = (mine, theirs) =>
    theirs ?? mine,
): T[] {
  const find = (list: T[], id: string | number) => list.find((item) => idOf(item) === id);
  return [...new Set([...cloud, ...local].map(idOf))].flatMap((id) => {
    const before = find(base, id);
    const mine = find(local, id);
    const theirs = find(cloud, id);
    const result = same(mine, before) ? theirs : same(theirs, before) ? mine : settle(mine, theirs);
    return result === undefined ? [] : [result];
  });
}

/** 比較內容，不受欄位順序影響 */
export function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const left = Object.entries(a);
  const right = b as Record<string, unknown>;
  return (
    Array.isArray(a) === Array.isArray(b) &&
    left.length === Object.keys(b).length &&
    left.every(([name, value]) => name in right && same(value, right[name]))
  );
}
