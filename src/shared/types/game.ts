export type CreatureAttribute = "LIGHTNING" | "STAR" | "FOREST" | "WATER";
export type Actor = "CHILD" | "PARENT";

export interface Creature {
  id: string;
  name: string;
  description: string;
  /** 初始幼年精靈無屬性 */
  attribute?: CreatureAttribute;
  stage: number;
  /** 由哪個型態進化而來；沒寫的是分岔點，上一階段誰都能選 */
  from?: string;
}

export interface GameProfile {
  childId: string;
  stars: number;
  currentCreatureId: string;
  evolutionStage: number;
}

export interface GameSettings {
  childDailyStarLimit: number;
  /** 進化階段 → 星星門檻 */
  evolutionThresholds: Record<number, number>;
  soundEnabled: boolean;
  /** 0–1 */
  soundVolume: number;
  voiceEnabled: boolean;
  /** 0–1 */
  voiceVolume: number;
  musicEnabled: boolean;
  /** 0–1 */
  musicVolume: number;
  socialEventsEnabled: boolean;
  /** 節日期間換上節日背景和裝扮 */
  seasonsEnabled: boolean;
  reducedMotion: boolean;
  gifts: Gift[];
  roomTheme: RoomTheme;
  /** 孩子幫精靈取的名字，進化後沿用；空字串代表還沒取 */
  petName: string;
  /** 「聽數字」出題的範圍，包含頭尾 */
  numberRange: NumberRange;
  /** 好習慣卡：家長選的習慣 ID，照目錄順序顯示 */
  habits: string[];
  /** 小星獸起床和睡覺的時間 */
  dayClock: DayClock;
}

/** 一天之中的分鐘數，例如 20:30 是 1230；起床一定比睡覺早 */
export interface DayClock {
  wake: number;
  sleep: number;
}

export interface NumberRange {
  from: number;
  to: number;
}

export type RoomTheme = "bedroom" | "garden" | "space";

/** 已打開、擺在房間裡的玩具；位置為房間寬高的百分比 */
export interface RoomItem {
  toyId: string;
  x: number;
  y: number;
  openedAt: string;
}

/** 已拆開的貼紙；picture 是單字的圖檔名 */
export interface Sticker {
  picture: string;
  openedAt: string;
}

/** 已經來的公主，和她現在穿的洋裝 */
export interface PrincessRecord {
  princessId: string;
  dressId: string;
  arrivedAt: string;
  /** 最後一次選她或幫她換裝的時間；最新的那位跟在小星獸身邊 */
  pickedAt: string;
}

/** 哪一天完成了公主的任務；每次得到一條緞帶，洋裝由緞帶的數量決定 */
export interface QuestDay {
  /** 當地日期，例如 2026-12-16；兩台裝置同一天都完成也只算一次 */
  day: string;
  princessId: string;
}

/** 星星蛋孵出來的小寵物；egg 是第幾顆蛋，兩台裝置孵同一顆只算一次 */
export interface PetRecord {
  egg: number;
  petId: string;
  hatchedAt: string;
}

/** 家長準備的真實禮物，累計星星達標後可以領 */
export interface Gift {
  id: string;
  name: string;
  stars: number;
  givenAt?: string;
}

export interface UnlockedCreature {
  creatureId: string;
  unlockedAt: string;
}

/** 首次達標時建立；尚無 chosenAt 即為待進化狀態 */
export interface EvolutionRecord {
  stage: number;
  reachedAt: string;
  chosenCreatureId?: string;
  chosenAt?: string;
}

export interface StarTransaction {
  id: string;
  /** 操作要求的增減數量，扣點為負數 */
  requestedAmount: number;
  /** 實際增減數量，扣到 0 為止 */
  amount: number;
  type: "ADD" | "SUBTRACT" | "UNDO";
  reason?: string;
  actor: Actor;
  createdAt: string;
  reversesTransactionId?: string;
}
