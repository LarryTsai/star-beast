import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  EvolutionRecord,
  GameProfile,
  GameSettings,
  PrincessRecord,
  RoomItem,
  StarTransaction,
  Sticker,
  UnlockedCreature,
  QuestDay,
  PetRecord,
} from "../shared/types/game";
import type { SyncState } from "../cloud/syncPlan";
import { CHILD_ID } from "../shared/constants/defaults";
import { newGameData } from "./backup";
import { SINGLETONS, type GameDb, type TableName, type WriteTx } from "./gameDb";

// keyPath、key 為 IndexedDB 與 idb 規定的名稱
interface StarBeastSchema extends DBSchema {
  profiles: { key: string; value: GameProfile };
  /** 使用自動遞增序號排序，裝置時間被調整時順序仍正確 */
  star_transactions: { key: number; value: StarTransaction; indexes: { byId: string } };
  unlocked_creatures: { key: string; value: UnlockedCreature };
  evolution_history: { key: number; value: EvolutionRecord };
  settings: { key: string; value: GameSettings };
  room_items: { key: string; value: RoomItem };
  stickers: { key: string; value: Sticker };
  princesses: { key: string; value: PrincessRecord };
  quest_days: { key: string; value: QuestDay };
  pets: { key: number; value: PetRecord };
  sync_state: { key: string; value: SyncState };
}

const DB_VERSION = 7;

export async function openStarBeastDb(name = "star-beast"): Promise<GameDb> {
  const db = await openDB<StarBeastSchema>(name, DB_VERSION, {
    async upgrade(db, oldVersion, _newVersion, tx) {
      // 新版本在後面加上 if (oldVersion < N)，不要修改既有區塊
      if (oldVersion < 1) {
        db.createObjectStore("profiles", { keyPath: "childId" });
        db.createObjectStore("star_transactions", { autoIncrement: true }).createIndex("byId", "id", {
          unique: true,
        });
        db.createObjectStore("unlocked_creatures", { keyPath: "creatureId" });
        db.createObjectStore("evolution_history", { keyPath: "stage" });
        db.createObjectStore("settings");

        const { profile, settings, unlocked } = newGameData(new Date());
        await tx.objectStore("profiles").add(profile);
        await tx.objectStore("settings").add(settings, CHILD_ID);
        for (const creature of unlocked) await tx.objectStore("unlocked_creatures").add(creature);
      }
      if (oldVersion < 2) db.createObjectStore("room_items", { keyPath: "toyId" });
      if (oldVersion < 3) {
        await db.createObjectStore("sync_state").add({ saveId: crypto.randomUUID() }, CHILD_ID);
      }
      if (oldVersion < 4) db.createObjectStore("stickers", { keyPath: "picture" });
      if (oldVersion < 5) db.createObjectStore("princesses", { keyPath: "princessId" });
      if (oldVersion < 6) db.createObjectStore("quest_days", { keyPath: "day" });
      if (oldVersion < 7) db.createObjectStore("pets", { keyPath: "egg" });
    },
    blocking(_current, _blocked, event) {
      // 其他分頁要升級資料庫時讓路，重新整理後使用新版
      (event.target as IDBDatabase).close();
    },
  });
  return { read: (work) => run(db, "readonly", work), write: (work) => run(db, "readwrite", work) };
}

const TABLES: readonly TableName[] = [
  "profiles",
  "star_transactions",
  "unlocked_creatures",
  "evolution_history",
  "settings",
  "room_items",
  "stickers",
  "princesses",
  "quest_days",
  "pets",
  "sync_state",
];

async function run<T>(
  db: IDBPDatabase<StarBeastSchema>,
  mode: IDBTransactionMode,
  work: (tx: WriteTx) => Promise<T>,
): Promise<T> {
  const tx = db.transaction(TABLES, mode);
  // 中途失敗時，錯誤由當下的讀寫丟出；這裡避免同一個錯誤再被回報一次
  tx.done.catch(() => undefined);
  // 各表的型別由 GameDb 介面保證，這裡不重複檢查
  const store = (table: TableName) => tx.objectStore(table) as unknown as IDBPObjectStoreLike;
  const idOf = (table: TableName) => (SINGLETONS.includes(table) ? CHILD_ID : undefined);
  const access: WriteTx = {
    get: async (table, id) => (await store(table).get(id)) as never,
    all: async (table) => (await store(table).getAll()) as never,
    add: async (table, row) => void (await store(table).add(row, idOf(table))),
    put: async (table, row) => void (await store(table).put(row, idOf(table))),
    clear: (table) => store(table).clear(),
  };
  try {
    const result = await work(access);
    await tx.done;
    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {
      // 已經因為錯誤自動取消
    }
    throw error;
  }
}

interface IDBPObjectStoreLike {
  get(id: string): Promise<unknown>;
  getAll(): Promise<unknown[]>;
  add(row: unknown, id?: string): Promise<unknown>;
  put(row: unknown, id?: string): Promise<unknown>;
  clear(): Promise<void>;
}
