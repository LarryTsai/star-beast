import type { GameProfile, GameSettings } from "../types/game";

/** 單一兒童檔案，MVP 固定使用同一個 ID */
export const CHILD_ID = "child-1";
export const STARTER_CREATURE_ID = "starter";

/** MVP 只開放第一次進化，後續階段開放時調高 */
export const MAX_OPEN_STAGE = 1;

export const PET_NAME_MAX = 8;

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
};
