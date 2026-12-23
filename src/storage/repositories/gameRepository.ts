import type { GameSettings } from "../../shared/types/game";
import { CHILD_ID } from "../../shared/constants/defaults";
import {
  changeStars,
  reachedMilestone,
  undoLatest,
  type Stamp,
  type StarOutcome,
  type StarRequest,
  type StarState,
} from "../../features/star-system/starRules";
import {
  chooseBranch,
  resetBranch,
  type EvolutionChange,
} from "../../features/evolution-system/evolutionRules";
import { withDefaults, type GameData } from "../backup";
import { DRESSES, princessProgress } from "../../features/princesses/princesses";
import { dayOf, dressesOf, questStatus, seasonsVisited } from "../../features/princesses/quests";
import { insideRoom, waitingToys } from "../../features/room/toys";
import { starsCollected, starsCollectedToday } from "../../features/star-collection/collection";
import { stickerProgress, stickerThing } from "../../features/stickers/stickers";
import { eggState, type Pet } from "../../features/pets/pets";
import { mergeGames, same } from "../../cloud/merge";
import type { CloudSave, LocalSave } from "../../cloud/syncPlan";
import type { GameDb, ReadTx, WriteTx } from "../gameDb";

export interface GameSnapshot extends GameData {
  stars: number;
}

export interface GameRepository {
  load(): Promise<GameSnapshot>;
  changeStars(request: StarRequest): Promise<StarOutcome>;
  undoLatest(): Promise<StarOutcome>;
  /** 儲存孩子選的分支；已選過或選項不符時回傳 false */
  chooseEvolution(creatureId: string): Promise<boolean>;
  /** 退回最近一次分支選擇；沒有可退回的選擇時回傳 false */
  resetEvolution(): Promise<boolean>;
  updateSettings(patch: Partial<GameSettings>): Promise<void>;
  /** 開放新的進化階段後，已經存夠星星的孩子不用再加一顆才能進化；有補上時回傳 true */
  catchUpEvolution(): Promise<boolean>;
  /** 打開玩具並擺進房間；星星不夠或已打開時回傳 false */
  openToy(toyId: string): Promise<boolean>;
  moveToy(toyId: string, x: number, y: number): Promise<void>;
  /** 拆開一張貼紙；沒有可以拆的或已經有了時回傳 false */
  openSticker(picture: string): Promise<boolean>;
  /** 請敲門的公主進來；沒有人在敲門時回傳 false */
  welcomePrincess(princessId: string): Promise<boolean>;
  /** 選公主並換洋裝；還沒有這位公主或這件洋裝時回傳 false */
  dressPrincess(princessId: string, dressId: string): Promise<boolean>;
  /** 完成公主今天的任務，得到一條緞帶；今天做過或星星還不夠時回傳 false */
  finishQuest(princessId: string): Promise<boolean>;
  /** 星星蛋長滿了才孵得出來；回傳孵出的小寵物，不行時為 undefined */
  hatchEgg(): Promise<Pet | undefined>;
  /** 以整份資料取代現有資料，用於匯入與重設；失敗時保留原資料 */
  replaceAll(data: GameData): Promise<void>;
  /** 遊戲內容在這台被修改並存好後通知；同步寫回的不算 */
  onChange(listener: () => void): () => void;
  readForSync(): Promise<LocalSave>;
  /** 把雲端同步的結果存回來；回傳遊戲內容是否有變 */
  finishSync(used: LocalSave, saved: CloudSave, uid: string): Promise<boolean>;
  /** 省略 uid 為解除綁定，這台的進度不變 */
  linkAccount(uid?: string): Promise<void>;
  /** 雲端資料刪除後，連同上次同步的紀錄一起清掉 */
  forgetSync(): Promise<void>;
}

const GAME_TABLES = [
  "profiles",
  "star_transactions",
  "evolution_history",
  "unlocked_creatures",
  "settings",
  "room_items",
  "stickers",
  "princesses",
  "quest_days",
  "pets",
] as const;

async function read(tx: ReadTx): Promise<GameSnapshot> {
  const [profile, settings, transactions, evolutions, unlocked, room, stickers, princesses, questDays, pets] = await Promise.all([
    tx.get("profiles", CHILD_ID),
    tx.get("settings", CHILD_ID),
    tx.all("star_transactions"),
    tx.all("evolution_history"),
    tx.all("unlocked_creatures"),
    tx.all("room_items"),
    tx.all("stickers"),
    tx.all("princesses"),
    tx.all("quest_days"),
    tx.all("pets"),
  ]);
  if (!profile || !settings) throw new Error("找不到遊戲資料");
  return {
    profile,
    stars: profile.stars,
    settings: withDefaults(settings),
    transactions,
    evolutions,
    unlocked,
    room,
    stickers,
    princesses,
    questDays,
    pets,
  };
}

async function write(tx: WriteTx, data: GameData) {
  await Promise.all([
    ...GAME_TABLES.map((table) => tx.clear(table)),
    tx.add("profiles", data.profile),
    tx.add("settings", data.settings),
    ...data.transactions.map((t) => tx.add("star_transactions", t)),
    ...data.evolutions.map((e) => tx.add("evolution_history", e)),
    ...data.unlocked.map((u) => tx.add("unlocked_creatures", u)),
    ...data.room.map((r) => tx.add("room_items", r)),
    ...data.stickers.map((s) => tx.add("stickers", s)),
    ...data.princesses.map((p) => tx.add("princesses", p)),
    ...data.questDays.map((q) => tx.add("quest_days", q)),
    ...data.pets.map((p) => tx.add("pets", p)),
  ]);
}

async function readSyncState(tx: ReadTx) {
  const state = await tx.get("sync_state", CHILD_ID);
  if (!state) throw new Error("找不到同步狀態");
  if (!state.last) return state;
  // 加入貼紙、公主之前同步的內容沒有這些欄位
  const data = { ...state.last.data };
  data.stickers ??= [];
  data.princesses ??= [];
  data.questDays ??= [];
  data.pets ??= [];
  return { ...state, last: { ...state.last, data } };
}

/** 和資料在同一個交易內標記待同步，中途關掉也不會漏 */
async function markChanged(tx: WriteTx, saveId?: string) {
  const state = await readSyncState(tx);
  const modifiedAt = new Date().toISOString();
  await tx.put("sync_state", { ...state, ...(saveId ? { saveId } : {}), modifiedAt, pending: true });
}

export function createGameRepository(
  db: GameDb,
  nextStamp: () => Stamp = () => ({ id: crypto.randomUUID(), now: new Date() }),
): GameRepository {
  const listeners = new Set<() => void>();

  /** 讀取、判定、寫入在同一個交易內；changed 為 false 時不標記也不通知 */
  async function change<T>(work: (tx: WriteTx) => Promise<{ changed: boolean; result: T }>) {
    const { changed, result } = await db.write(async (tx) => {
      const done = await work(tx);
      if (done.changed) await markChanged(tx);
      return done;
    });
    if (changed) listeners.forEach((tell) => tell());
    return result;
  }

  const commit = (decide: (state: StarState, stamp: Stamp) => StarOutcome) =>
    change(async (tx) => {
      const snapshot = await read(tx);
      const outcome = decide(snapshot, nextStamp());
      if (outcome.ok) {
        await tx.put("profiles", { ...snapshot.profile, stars: outcome.stars });
        await tx.add("star_transactions", outcome.transaction);
        if (outcome.evolution) await tx.add("evolution_history", outcome.evolution);
      }
      return { changed: outcome.ok, result: outcome };
    });

  const commitEvolution = (
    decide: (snapshot: GameSnapshot, now: Date) => EvolutionChange | undefined,
  ) =>
    change(async (tx) => {
      const { now } = nextStamp();
      const next = decide(await read(tx), now);
      if (next) {
        const { profile, evolution } = next;
        const creatureId = profile.currentCreatureId;
        await tx.put("profiles", profile);
        await tx.put("evolution_history", evolution);
        // 重選曾經解鎖的型態時，保留第一次解鎖的時間
        if (!(await tx.get("unlocked_creatures", creatureId))) {
          await tx.add("unlocked_creatures", { creatureId, unlockedAt: now.toISOString() });
        }
      }
      return { changed: next !== undefined, result: next !== undefined };
    });

  return {
    load: () => db.read(read),
    changeStars: (request) => commit((state, stamp) => changeStars(state, request, stamp)),
    undoLatest: () => commit(undoLatest),
    chooseEvolution: (creatureId) =>
      commitEvolution((s, now) => chooseBranch(s.profile, s.evolutions, creatureId, now)),
    resetEvolution: () => commitEvolution((s) => resetBranch(s.profile, s.evolutions)),
    updateSettings: (patch) =>
      change(async (tx) => {
        const snapshot = await read(tx);
        const settings = { ...snapshot.settings, ...patch };
        await tx.put("settings", settings);
        // 門檻調低後，現有星星可能已經達標
        const evolution = reachedMilestone({ ...snapshot, settings }, nextStamp().now);
        if (evolution) await tx.add("evolution_history", evolution);
        return { changed: true, result: undefined };
      }),
    catchUpEvolution: () =>
      change(async (tx) => {
        const evolution = reachedMilestone(await read(tx), nextStamp().now);
        if (evolution) await tx.add("evolution_history", evolution);
        return { changed: evolution !== undefined, result: evolution !== undefined };
      }),
    openToy: (toyId) =>
      change(async (tx) => {
        const { transactions, room } = await read(tx);
        const toy = waitingToys(starsCollected(transactions), room).find((t) => t.id === toyId);
        if (toy) {
          const { x, y } = toy;
          await tx.add("room_items", { toyId, x, y, openedAt: nextStamp().now.toISOString() });
        }
        return { changed: toy !== undefined, result: toy !== undefined };
      }),
    moveToy: (toyId, x, y) =>
      change(async (tx) => {
        const item = await tx.get("room_items", toyId);
        if (item) await tx.put("room_items", { ...item, ...insideRoom(x, y) });
        return { changed: item !== undefined, result: undefined };
      }),
    openSticker: (picture) =>
      change(async (tx) => {
        const { transactions, stickers } = await read(tx);
        const ok =
          stickerThing(picture) !== undefined &&
          !stickers.some((s) => s.picture === picture) &&
          stickerProgress(starsCollected(transactions), stickers).waiting > 0;
        if (ok) await tx.add("stickers", { picture, openedAt: nextStamp().now.toISOString() });
        return { changed: ok, result: ok };
      }),
    welcomePrincess: (princessId) =>
      change(async (tx) => {
        const { transactions, princesses } = await read(tx);
        const { now } = nextStamp();
        const { knocking } = princessProgress(starsCollected(transactions), princesses, now);
        const dress = DRESSES.find((d) => d.from === princessId);
        const ok = knocking?.id === princessId && dress !== undefined;
        if (ok) {
          const at = now.toISOString();
          await tx.add("princesses", { princessId, dressId: dress.id, arrivedAt: at, pickedAt: at });
        }
        return { changed: ok, result: ok };
      }),
    dressPrincess: (princessId, dressId) =>
      change(async (tx) => {
        const { princesses, questDays, transactions } = await read(tx);
        const record = princesses.find((p) => p.princessId === princessId);
        const seasons = seasonsVisited(transactions, nextStamp().now);
        const ok = record !== undefined && dressesOf(princesses, questDays, seasons).some((d) => d.id === dressId);
        if (ok) await tx.put("princesses", { ...record, dressId, pickedAt: nextStamp().now.toISOString() });
        return { changed: ok, result: ok };
      }),
    finishQuest: (princessId) =>
      change(async (tx) => {
        const { princesses, questDays, transactions } = await read(tx);
        const { now } = nextStamp();
        const ok =
          princesses.some((p) => p.princessId === princessId) &&
          questStatus(questDays, starsCollectedToday(transactions, now), now).state === "ready";
        if (ok) await tx.add("quest_days", { day: dayOf(now), princessId });
        return { changed: ok, result: ok };
      }),
    hatchEgg: () =>
      change(async (tx) => {
        const { transactions, pets } = await read(tx);
        const { now } = nextStamp();
        const egg = eggState(transactions, pets, now);
        if (egg.ready) await tx.add("pets", { egg: egg.egg, petId: egg.pet.id, hatchedAt: now.toISOString() });
        return { changed: egg.ready, result: egg.ready ? egg.pet : undefined };
      }),
    replaceAll: (data) =>
      change(async (tx) => {
        await write(tx, data);
        // 換新編號，同步時才知道是整份換掉，不會和舊進度合併
        await markChanged(tx, nextStamp().id);
        return { changed: true, result: undefined };
      }),
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    readForSync: () =>
      db.read(async (tx) => {
        const { stars: _, ...data } = await read(tx);
        return { state: await readSyncState(tx), data };
      }),
    finishSync: (used, saved, uid) =>
      db.write(async (tx) => {
        const { stars: _, ...current } = await read(tx);
        const state = await readSyncState(tx);
        // 同步途中重設、匯入或解除綁定時，這次結果作廢
        if (state.saveId !== used.state.saveId || state.linkedUid !== uid) return false;
        const { now } = nextStamp();
        // 同步途中孩子又按了星星，要一起保留，並維持待同步
        const next = mergeGames(used.data, current, saved.data, now, true);
        const changed = !same(next, current);
        if (changed) await write(tx, next);
        const { modifiedAt } = state;
        await tx.put("sync_state", {
          saveId: saved.saveId,
          linkedUid: uid,
          pending: !same(next, saved.data),
          last: { uid, ...saved, at: now.toISOString() },
          ...(modifiedAt ? { modifiedAt } : {}),
        });
        return changed;
      }),
    linkAccount: (uid) =>
      db.write(async (tx) => {
        const { linkedUid: _, ...state } = await readSyncState(tx);
        await tx.put("sync_state", { ...state, ...(uid ? { linkedUid: uid } : {}) });
      }),
    forgetSync: () =>
      db.write(async (tx) => {
        const { saveId } = await readSyncState(tx);
        await tx.put("sync_state", { saveId });
      }),
  };
}
