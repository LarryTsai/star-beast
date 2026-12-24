import type { ImageSourcePropType } from "react-native";
import type { CreatureAttribute } from "@game/shared/types/game";
import forestRig from "../../../public/creatures/forest/rig.json";
import lightningRig from "../../../public/creatures/lightning/rig.json";
import starlightRig from "../../../public/creatures/starlight/rig.json";
import lightning2Rig from "../../../public/creatures/lightning-2/rig.json";
import starlight2Rig from "../../../public/creatures/starlight-2/rig.json";
import lightning3Rig from "../../../public/creatures/lightning-3/rig.json";
import starlight3Rig from "../../../public/creatures/starlight-3/rig.json";
import starterRig from "../../../public/creatures/starter/rig.json";
import waterRig from "../../../public/creatures/water/rig.json";

/** 每個型態共用的 15 層 */
export type BaseLayer =
  | "tail"
  | "tailStar"
  | "armL"
  | "armR"
  | "body"
  | "bellyStar"
  | "earL"
  | "earR"
  | "head"
  | "crown"
  | "faceBlink"
  | "faceLaugh"
  | "faceSurprised"
  | "faceThinking"
  | "faceYawn";
/** 有翅膀的型態另外多兩層，放在最後面 */
export type LayerName = BaseLayer | "wingL" | "wingR";

export interface Rig {
  layers: Partial<Record<string, { x: number; y: number; w: number; h: number; pivot: number[] }>>;
}

export interface CreatureArt {
  images: Record<BaseLayer, ImageSourcePropType> & Partial<Record<"wingL" | "wingR", ImageSourcePropType>>;
  rig: Rig;
  /** soft：翅膀比較大，往上只拍一點點，才不會蓋到頭；grand：第三階段的大翅膀，慢慢拍，不再疊光之翅膀 */
  wings?: "soft" | "grand";
}

/* Metro 只能打包寫死路徑的 require，所以每個型態各列一次 */
const STARTER: CreatureArt = {
  rig: starterRig,
  images: {
    tail: require("../../../public/creatures/starter/tail.webp"),
    tailStar: require("../../../public/creatures/starter/tailStar.webp"),
    armL: require("../../../public/creatures/starter/armL.webp"),
    armR: require("../../../public/creatures/starter/armR.webp"),
    body: require("../../../public/creatures/starter/body.webp"),
    bellyStar: require("../../../public/creatures/starter/bellyStar.webp"),
    earL: require("../../../public/creatures/starter/earL.webp"),
    earR: require("../../../public/creatures/starter/earR.webp"),
    head: require("../../../public/creatures/starter/head.webp"),
    crown: require("../../../public/creatures/starter/crown.webp"),
    faceBlink: require("../../../public/creatures/starter/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/starter/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/starter/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/starter/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/starter/faceYawn.webp"),
  },
};

const LIGHTNING: CreatureArt = {
  rig: lightningRig,
  images: {
    tail: require("../../../public/creatures/lightning/tail.webp"),
    tailStar: require("../../../public/creatures/lightning/tailStar.webp"),
    armL: require("../../../public/creatures/lightning/armL.webp"),
    armR: require("../../../public/creatures/lightning/armR.webp"),
    body: require("../../../public/creatures/lightning/body.webp"),
    bellyStar: require("../../../public/creatures/lightning/bellyStar.webp"),
    earL: require("../../../public/creatures/lightning/earL.webp"),
    earR: require("../../../public/creatures/lightning/earR.webp"),
    head: require("../../../public/creatures/lightning/head.webp"),
    crown: require("../../../public/creatures/lightning/crown.webp"),
    faceBlink: require("../../../public/creatures/lightning/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/lightning/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/lightning/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/lightning/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/lightning/faceYawn.webp"),
  },
};

const STARLIGHT: CreatureArt = {
  rig: starlightRig,
  images: {
    wingL: require("../../../public/creatures/starlight/wingL.webp"),
    wingR: require("../../../public/creatures/starlight/wingR.webp"),
    tail: require("../../../public/creatures/starlight/tail.webp"),
    tailStar: require("../../../public/creatures/starlight/tailStar.webp"),
    armL: require("../../../public/creatures/starlight/armL.webp"),
    armR: require("../../../public/creatures/starlight/armR.webp"),
    body: require("../../../public/creatures/starlight/body.webp"),
    bellyStar: require("../../../public/creatures/starlight/bellyStar.webp"),
    earL: require("../../../public/creatures/starlight/earL.webp"),
    earR: require("../../../public/creatures/starlight/earR.webp"),
    head: require("../../../public/creatures/starlight/head.webp"),
    crown: require("../../../public/creatures/starlight/crown.webp"),
    faceBlink: require("../../../public/creatures/starlight/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/starlight/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/starlight/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/starlight/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/starlight/faceYawn.webp"),
  },
};

/* 第二階段：圖層和第一階段相同，畫布一樣大，顯示時放大一些 */
const LIGHTNING_2: CreatureArt = {
  rig: lightning2Rig,
  images: {
    tail: require("../../../public/creatures/lightning-2/tail.webp"),
    tailStar: require("../../../public/creatures/lightning-2/tailStar.webp"),
    armL: require("../../../public/creatures/lightning-2/armL.webp"),
    armR: require("../../../public/creatures/lightning-2/armR.webp"),
    body: require("../../../public/creatures/lightning-2/body.webp"),
    bellyStar: require("../../../public/creatures/lightning-2/bellyStar.webp"),
    earL: require("../../../public/creatures/lightning-2/earL.webp"),
    earR: require("../../../public/creatures/lightning-2/earR.webp"),
    head: require("../../../public/creatures/lightning-2/head.webp"),
    crown: require("../../../public/creatures/lightning-2/crown.webp"),
    faceBlink: require("../../../public/creatures/lightning-2/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/lightning-2/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/lightning-2/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/lightning-2/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/lightning-2/faceYawn.webp"),
  },
};

const STARLIGHT_2: CreatureArt = {
  rig: starlight2Rig,
  wings: "soft",
  images: {
    wingL: require("../../../public/creatures/starlight-2/wingL.webp"),
    wingR: require("../../../public/creatures/starlight-2/wingR.webp"),
    tail: require("../../../public/creatures/starlight-2/tail.webp"),
    tailStar: require("../../../public/creatures/starlight-2/tailStar.webp"),
    armL: require("../../../public/creatures/starlight-2/armL.webp"),
    armR: require("../../../public/creatures/starlight-2/armR.webp"),
    body: require("../../../public/creatures/starlight-2/body.webp"),
    bellyStar: require("../../../public/creatures/starlight-2/bellyStar.webp"),
    earL: require("../../../public/creatures/starlight-2/earL.webp"),
    earR: require("../../../public/creatures/starlight-2/earR.webp"),
    head: require("../../../public/creatures/starlight-2/head.webp"),
    crown: require("../../../public/creatures/starlight-2/crown.webp"),
    faceBlink: require("../../../public/creatures/starlight-2/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/starlight-2/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/starlight-2/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/starlight-2/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/starlight-2/faceYawn.webp"),
  },
};

/* 第三階段：兩隻都有大翅膀 */
const LIGHTNING_3: CreatureArt = {
  rig: lightning3Rig,
  wings: "grand",
  images: {
    wingL: require("../../../public/creatures/lightning-3/wingL.webp"),
    wingR: require("../../../public/creatures/lightning-3/wingR.webp"),
    tail: require("../../../public/creatures/lightning-3/tail.webp"),
    tailStar: require("../../../public/creatures/lightning-3/tailStar.webp"),
    armL: require("../../../public/creatures/lightning-3/armL.webp"),
    armR: require("../../../public/creatures/lightning-3/armR.webp"),
    body: require("../../../public/creatures/lightning-3/body.webp"),
    bellyStar: require("../../../public/creatures/lightning-3/bellyStar.webp"),
    earL: require("../../../public/creatures/lightning-3/earL.webp"),
    earR: require("../../../public/creatures/lightning-3/earR.webp"),
    head: require("../../../public/creatures/lightning-3/head.webp"),
    crown: require("../../../public/creatures/lightning-3/crown.webp"),
    faceBlink: require("../../../public/creatures/lightning-3/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/lightning-3/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/lightning-3/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/lightning-3/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/lightning-3/faceYawn.webp"),
  },
};

const STARLIGHT_3: CreatureArt = {
  rig: starlight3Rig,
  wings: "grand",
  images: {
    wingL: require("../../../public/creatures/starlight-3/wingL.webp"),
    wingR: require("../../../public/creatures/starlight-3/wingR.webp"),
    tail: require("../../../public/creatures/starlight-3/tail.webp"),
    tailStar: require("../../../public/creatures/starlight-3/tailStar.webp"),
    armL: require("../../../public/creatures/starlight-3/armL.webp"),
    armR: require("../../../public/creatures/starlight-3/armR.webp"),
    body: require("../../../public/creatures/starlight-3/body.webp"),
    bellyStar: require("../../../public/creatures/starlight-3/bellyStar.webp"),
    earL: require("../../../public/creatures/starlight-3/earL.webp"),
    earR: require("../../../public/creatures/starlight-3/earR.webp"),
    head: require("../../../public/creatures/starlight-3/head.webp"),
    crown: require("../../../public/creatures/starlight-3/crown.webp"),
    faceBlink: require("../../../public/creatures/starlight-3/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/starlight-3/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/starlight-3/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/starlight-3/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/starlight-3/faceYawn.webp"),
  },
};

/* 朋友的表情層目前有幾張是透明圖，臉會維持微笑；美術用同檔名補上就好 */
const FOREST: CreatureArt = {
  rig: forestRig,
  images: {
    tail: require("../../../public/creatures/forest/tail.webp"),
    tailStar: require("../../../public/creatures/forest/tailStar.webp"),
    armL: require("../../../public/creatures/forest/armL.webp"),
    armR: require("../../../public/creatures/forest/armR.webp"),
    body: require("../../../public/creatures/forest/body.webp"),
    bellyStar: require("../../../public/creatures/forest/bellyStar.webp"),
    earL: require("../../../public/creatures/forest/earL.webp"),
    earR: require("../../../public/creatures/forest/earR.webp"),
    head: require("../../../public/creatures/forest/head.webp"),
    crown: require("../../../public/creatures/forest/crown.webp"),
    faceBlink: require("../../../public/creatures/forest/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/forest/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/forest/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/forest/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/forest/faceYawn.webp"),
  },
};

const WATER: CreatureArt = {
  rig: waterRig,
  images: {
    tail: require("../../../public/creatures/water/tail.webp"),
    tailStar: require("../../../public/creatures/water/tailStar.webp"),
    armL: require("../../../public/creatures/water/armL.webp"),
    armR: require("../../../public/creatures/water/armR.webp"),
    body: require("../../../public/creatures/water/body.webp"),
    bellyStar: require("../../../public/creatures/water/bellyStar.webp"),
    earL: require("../../../public/creatures/water/earL.webp"),
    earR: require("../../../public/creatures/water/earR.webp"),
    head: require("../../../public/creatures/water/head.webp"),
    crown: require("../../../public/creatures/water/crown.webp"),
    faceBlink: require("../../../public/creatures/water/faceBlink.webp"),
    faceLaugh: require("../../../public/creatures/water/faceLaugh.webp"),
    faceSurprised: require("../../../public/creatures/water/faceSurprised.webp"),
    faceThinking: require("../../../public/creatures/water/faceThinking.webp"),
    faceYawn: require("../../../public/creatures/water/faceYawn.webp"),
  },
};

const BY_ATTRIBUTE: Record<CreatureAttribute, CreatureArt> = { LIGHTNING, STAR: STARLIGHT, FOREST, WATER };
const SECOND_STAGE: Partial<Record<CreatureAttribute, CreatureArt>> = { LIGHTNING: LIGHTNING_2, STAR: STARLIGHT_2 };
const THIRD_STAGE: Partial<Record<CreatureAttribute, CreatureArt>> = { LIGHTNING: LIGHTNING_3, STAR: STARLIGHT_3 };

/** 沒有屬性是小星獸；還沒有後面階段圖的屬性用前一個階段 */
export function artFor(attribute: CreatureAttribute | undefined, stage = 1): CreatureArt {
  if (!attribute) return STARTER;
  return (stage >= 3 && THIRD_STAGE[attribute]) || (stage >= 2 && SECOND_STAGE[attribute]) || BY_ATTRIBUTE[attribute];
}

/** 進化越多次，顯示得越大 */
export const sizeOfStage = (stage: number) => (stage >= 3 ? 1.25 : stage >= 2 ? 1.15 : 1);
/** 放大是從腳底往上長，上面要多留這麼多，耳朵才不會蓋到標題 */
export const headroomOf = (width: number, stage: number) => width * (sizeOfStage(stage) - 1) * 0.6;

/** 原圖畫布換算到 240×220，腳底對齊陰影 */
const SCALE = 0.15;
const toCanvas = (x: number, y: number): [number, number] => [38 + x * SCALE, 17.8 + y * SCALE];

function layerOf({ rig }: { rig: Rig }, name: string) {
  const layer = rig.layers[name];
  if (!layer) throw new Error(`rig.json 缺少圖層 ${name}`);
  return layer;
}

export const boxOf = (art: { rig: Rig }, name: string): [number, number, number, number] => {
  const { x, y, w, h } = layerOf(art, name);
  return [...toCanvas(x, y), w * SCALE, h * SCALE];
};

export const pivotOf = (art: { rig: Rig }, name: string): [number, number] => {
  const [x, y] = layerOf(art, name).pivot as [number, number];
  return toCanvas(x, y);
};
