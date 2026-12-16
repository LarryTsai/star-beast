import { createContext, useContext } from "react";
import type { ImageSourcePropType } from "react-native";
import { seasonOn, type SeasonId } from "@game/features/season/seasons";
import type { Rig } from "../creature/creatureArt";

/** 節日配件，座標和角色的 rig.json 相同，三隻星獸共用 */
export interface Outfit {
  rig: Rig;
  /** 戴在兩耳之間，戴上時不畫額頭的星星 */
  hat?: ImageSourcePropType;
  neck?: ImageSourcePropType;
}

interface SeasonArt {
  /** 節日版首頁背景，構圖和 home.webp 相同 */
  home?: ImageSourcePropType;
  outfit?: Outfit;
}

/**
 * 已經有圖的節日。打包只能收已經存在的檔案，所以到一張加一行；沒有的就維持平常的樣子，例如
 * christmas: {
 *   home: require("../../../public/backgrounds/home-christmas.webp"),
 *   outfit: {
 *     rig: require("../../../public/seasons/christmas/rig.json"),
 *     hat: require("../../../public/seasons/christmas/hat.webp"),
 *   },
 * },
 */
const SEASON_ART: Partial<Record<SeasonId, SeasonArt>> = {};

/** 還沒有任何節日圖時，家長設定不顯示節日開關 */
export const HAS_SEASON_ART = Object.keys(SEASON_ART).length > 0;

export function seasonArtOn(date: Date): SeasonArt | undefined {
  const season = seasonOn(date);
  return season && SEASON_ART[season];
}

/** 只包住首頁和我的家；圖鑑等其他畫面維持原本的樣子 */
export const SeasonContext = createContext<SeasonArt | undefined>(undefined);
export const useSeason = () => useContext(SeasonContext);
