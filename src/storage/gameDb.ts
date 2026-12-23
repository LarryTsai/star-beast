import type { SyncState } from "../cloud/syncPlan";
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

/** 各資料表存放的內容 */
export interface Tables {
  profiles: GameProfile;
  star_transactions: StarTransaction;
  unlocked_creatures: UnlockedCreature;
  evolution_history: EvolutionRecord;
  settings: GameSettings;
  room_items: RoomItem;
  stickers: Sticker;
  princesses: PrincessRecord;
  quest_days: QuestDay;
  pets: PetRecord;
  sync_state: SyncState;
}

export type TableName = keyof Tables;

/** 內容本身沒有編號的表，一律以 CHILD_ID 存取，只有一筆 */
export const SINGLETONS: readonly TableName[] = ["settings", "sync_state"];

export interface ReadTx {
  get<T extends TableName>(table: T, id: string): Promise<Tables[T] | undefined>;
  /** 星星紀錄依加入順序，其他依編號排列 */
  all<T extends TableName>(table: T): Promise<Tables[T][]>;
}

export interface WriteTx extends ReadTx {
  /** 編號重複時失敗 */
  add<T extends TableName>(table: T, row: Tables[T]): Promise<void>;
  put<T extends TableName>(table: T, row: Tables[T]): Promise<void>;
  clear(table: TableName): Promise<void>;
}

/** 遊戲邏輯只依賴這個介面：App 用 SQLite，在瀏覽器預覽時用 IndexedDB */
export interface GameDb {
  read<T>(work: (tx: ReadTx) => Promise<T>): Promise<T>;
  /** 整段一起成功或一起失敗；work 丟出錯誤時全部不寫入。同時只會有一段在執行 */
  write<T>(work: (tx: WriteTx) => Promise<T>): Promise<T>;
}
