import { createContext, useContext } from "react";
import type { ImageSourcePropType } from "react-native";
import { seasonOn, type SeasonId } from "@game/features/season/seasons";
import christmasRig from "../../../public/seasons/christmas/rig.json";
import christmasGuestRig from "../../../public/seasons/christmas/guest/rig.json";
import halloweenRig from "../../../public/seasons/halloween/rig.json";
import halloweenGuestRig from "../../../public/seasons/halloween/guest/rig.json";
import lunarRig from "../../../public/seasons/lunarNewYear/rig.json";
import lunarGuestRig from "../../../public/seasons/lunarNewYear/guest/rig.json";
import type { Rig } from "../creature/creatureArt";

/** 節日配件，座標和角色的 rig.json 相同，三隻星獸共用 */
export interface Outfit {
  rig: Rig;
  /** 戴在兩耳之間，戴上時不畫額頭的星星 */
  hat?: ImageSourcePropType;
  neck?: ImageSourcePropType;
}

/** 圖層由後到前：手臂、身體、頭 */
export interface GuestArt {
  rig: Rig;
  images: Record<"armL" | "armR" | "body" | "head", ImageSourcePropType> & { faceBlink?: ImageSourcePropType };
}

interface SeasonArt {
  /** 節日版首頁背景，構圖和 home.webp 相同 */
  home?: ImageSourcePropType;
  /** 節日版「我的家」臥室，構圖和 room-bedroom.webp 相同 */
  bedroom?: ImageSourcePropType;
  outfit?: Outfit;
  /** 節日期間偶爾來串門子的客人 */
  guest?: GuestArt;
}

/** 已經有圖的節日；沒有列出來的節日維持平常的樣子 */
const SEASON_ART: Partial<Record<SeasonId, SeasonArt>> = {
  christmas: {
    home: require("../../../public/backgrounds/home-christmas.webp"),
    bedroom: require("../../../public/backgrounds/room-bedroom-christmas.webp"),
    outfit: {
      rig: christmasRig,
      hat: require("../../../public/seasons/christmas/hat.webp"),
      neck: require("../../../public/seasons/christmas/neck.webp"),
    },
    guest: {
      rig: christmasGuestRig,
      images: {
        armL: require("../../../public/seasons/christmas/guest/armL.webp"),
        armR: require("../../../public/seasons/christmas/guest/armR.webp"),
        body: require("../../../public/seasons/christmas/guest/body.webp"),
        head: require("../../../public/seasons/christmas/guest/head.webp"),
        faceBlink: require("../../../public/seasons/christmas/guest/faceBlink.webp"),
      },
    },
  },
  halloween: {
    home: require("../../../public/backgrounds/home-halloween.webp"),
    outfit: {
      rig: halloweenRig,
      hat: require("../../../public/seasons/halloween/hat.webp"),
      neck: require("../../../public/seasons/halloween/neck.webp"),
    },
    guest: {
      rig: halloweenGuestRig,
      images: {
        armL: require("../../../public/seasons/halloween/guest/armL.webp"),
        armR: require("../../../public/seasons/halloween/guest/armR.webp"),
        body: require("../../../public/seasons/halloween/guest/body.webp"),
        head: require("../../../public/seasons/halloween/guest/head.webp"),
      },
    },
  },
  lunarNewYear: {
    home: require("../../../public/backgrounds/home-lunar-new-year.webp"),
    bedroom: require("../../../public/backgrounds/room-bedroom-lunar-new-year.webp"),
    outfit: {
      rig: lunarRig,
      hat: require("../../../public/seasons/lunarNewYear/hat.webp"),
      neck: require("../../../public/seasons/lunarNewYear/neck.webp"),
    },
    guest: {
      rig: lunarGuestRig,
      images: {
        armL: require("../../../public/seasons/lunarNewYear/guest/armL.webp"),
        armR: require("../../../public/seasons/lunarNewYear/guest/armR.webp"),
        body: require("../../../public/seasons/lunarNewYear/guest/body.webp"),
        head: require("../../../public/seasons/lunarNewYear/guest/head.webp"),
        faceBlink: require("../../../public/seasons/lunarNewYear/guest/faceBlink.webp"),
      },
    },
  },
};

/** 還沒有任何節日圖時，家長設定不顯示節日開關 */
export const HAS_SEASON_ART = Object.keys(SEASON_ART).length > 0;

/** 這個節日畫好了哪些東西；家長區用來說明節日期間會看到什麼 */
export function seasonArtOf(id: SeasonId) {
  const art = SEASON_ART[id];
  return { home: !!art?.home, bedroom: !!art?.bedroom, outfit: !!art?.outfit, guest: !!art?.guest };
}

export function seasonArtOn(date: Date): SeasonArt | undefined {
  const season = seasonOn(date);
  return season && SEASON_ART[season];
}

/** 只包住首頁和我的家；圖鑑等其他畫面維持原本的樣子 */
export const SeasonContext = createContext<SeasonArt | undefined>(undefined);
export const useSeason = () => useContext(SeasonContext);
