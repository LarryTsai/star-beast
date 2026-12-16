import type { ImageSourcePropType } from "react-native";
import type { CreatureAttribute } from "@game/shared/types/game";
import lightningRig from "../../../public/creatures/lightning/rig.json";
import starlightRig from "../../../public/creatures/starlight/rig.json";
import starterRig from "../../../public/creatures/starter/rig.json";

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

const BY_ATTRIBUTE: Partial<Record<CreatureAttribute, CreatureArt>> = { LIGHTNING, STAR: STARLIGHT };

/** 沒有屬性是小星獸；還沒有正式圖的型態回傳 undefined，改畫暫代圖 */
export function artFor(attribute: CreatureAttribute | undefined): CreatureArt | undefined {
  return attribute ? BY_ATTRIBUTE[attribute] : STARTER;
}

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
