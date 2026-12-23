import type { DayClock, GameProfile, GameSettings, NumberRange } from "../types/game";

/** 單一兒童檔案，MVP 固定使用同一個 ID */
export const CHILD_ID = "child-1";
export const STARTER_CREATURE_ID = "starter";

/** 已經開放到第幾次進化；新階段的圖和規則做好後調高 */
export const MAX_OPEN_STAGE = 2;

export const PET_NAME_MAX = 8;

/** 「聽數字」可以設定的範圍；最大和最小至少差 NUMBER_SPAN，三個選項才不會太像 */
export const NUMBER_LOWEST = 1;
export const NUMBER_HIGHEST = 100;
export const NUMBER_SPAN = 5;
export const DEFAULT_NUMBER_RANGE: NumberRange = { from: 1, to: 10 };

/** 一開始先放幾張最常用的好習慣卡，家長再自己增減 */
export const DEFAULT_HABITS: readonly string[] = ["morning-teeth", "get-dressed", "tidy-toys", "night-teeth", "bed-on-time"];
/** 早上 7:00 起床、晚上 8:30 睡覺 */
export const DEFAULT_DAY_CLOCK: DayClock = { wake: 7 * 60, sleep: 20 * 60 + 30 };
/** 時間以 15 分鐘為一格，起床和睡覺至少差 8 小時 */
export const CLOCK_STEP = 15;
export const AWAKE_AT_LEAST = 8 * 60;

export const DEFAULT_PROFILE: GameProfile = {
  childId: CHILD_ID,
  stars: 0,
  currentCreatureId: STARTER_CREATURE_ID,
  evolutionStage: 0,
};

export const DEFAULT_SETTINGS: GameSettings = {
  childDailyStarLimit: 10,
  evolutionThresholds: { 1: 20, 2: 50, 3: 100, 4: 200 },
  soundEnabled: true,
  soundVolume: 0.8,
  voiceEnabled: true,
  voiceVolume: 0.8,
  musicEnabled: true,
  // 背景音樂預設小聲，不蓋過精靈說話
  musicVolume: 0.4,
  socialEventsEnabled: true,
  seasonsEnabled: true,
  reducedMotion: false,
  gifts: [
    { id: "gift-1", name: "小禮物", stars: 10 },
    { id: "gift-2", name: "中禮物", stars: 30 },
    { id: "gift-3", name: "大禮物", stars: 60 },
    { id: "gift-4", name: "超級大禮物", stars: 100 },
  ],
  roomTheme: "bedroom",
  petName: "",
  numberRange: DEFAULT_NUMBER_RANGE,
  habits: [...DEFAULT_HABITS],
  dayClock: DEFAULT_DAY_CLOCK,
};
