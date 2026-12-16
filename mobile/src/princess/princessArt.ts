// 由 scripts/cut-princess.py 產生，不要手動修改
import type { ImageSourcePropType } from "react-native";
import type { Box } from "../creature/Part";

export interface Piece {
  source: ImageSourcePropType;
  /** 在 240x220 畫布上的位置 */
  box: Box;
}

export const ARMS: { L: Piece; R: Piece } = {
  L: { source: require("../../../public/princesses/arm-l.webp"), box: [69.26, 120.42, 27.57, 30.12] },
  R: { source: require("../../../public/princesses/arm-r.webp"), box: [143.87, 120.42, 27.34, 30.35] },
};

export const HEADS: Record<string, Piece> = {
  rapunzel: { source: require("../../../public/princesses/rapunzel.webp"), box: [70.18, 5.03, 98.94, 168.45] },
  "snow-white": { source: require("../../../public/princesses/snow-white.webp"), box: [66.71, 4.8, 106.81, 100.79] },
};

export const BODIES: Record<string, Piece> = {
  apple: { source: require("../../../public/princesses/dress-apple.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  rose: { source: require("../../../public/princesses/dress-rose.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  rainbow: { source: require("../../../public/princesses/dress-rainbow.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  strawberry: { source: require("../../../public/princesses/dress-strawberry.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  snowflake: { source: require("../../../public/princesses/dress-snowflake.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  gold: { source: require("../../../public/princesses/dress-gold.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  lavender: { source: require("../../../public/princesses/dress-lavender.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  butterfly: { source: require("../../../public/princesses/dress-butterfly.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "cherry-blossom": { source: require("../../../public/princesses/dress-cherry-blossom.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  ballet: { source: require("../../../public/princesses/dress-ballet.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  ocean: { source: require("../../../public/princesses/dress-ocean.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  cupcake: { source: require("../../../public/princesses/dress-cupcake.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  sunflower: { source: require("../../../public/princesses/dress-sunflower.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  forest: { source: require("../../../public/princesses/dress-forest.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "night-sky": { source: require("../../../public/princesses/dress-night-sky.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  plum: { source: require("../../../public/princesses/dress-plum.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  candy: { source: require("../../../public/princesses/dress-candy.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "star-beast": { source: require("../../../public/princesses/dress-star-beast.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "red-cape": { source: require("../../../public/princesses/dress-red-cape.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  unicorn: { source: require("../../../public/princesses/dress-unicorn.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  peacock: { source: require("../../../public/princesses/dress-peacock.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "swan-lake": { source: require("../../../public/princesses/dress-swan-lake.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "desert-jewel": { source: require("../../../public/princesses/dress-desert-jewel.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  blueberry: { source: require("../../../public/princesses/dress-blueberry.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  pajamas: { source: require("../../../public/princesses/dress-pajamas.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  raincoat: { source: require("../../../public/princesses/dress-raincoat.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  school: { source: require("../../../public/princesses/dress-school.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  christmas: { source: require("../../../public/princesses/dress-christmas.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  halloween: { source: require("../../../public/princesses/dress-halloween.webp"), box: [65.32, 91.92, 109.59, 113.76] },
  "ice-crystal": { source: require("../../../public/princesses/dress-ice-crystal.webp"), box: [65.32, 91.92, 109.59, 113.76] },
};

/** 已經有正式圖的洋裝；其他的是換顏色代替，畫面會加上圖案 */
export const DRAWN: ReadonlySet<string> = new Set(["ice-crystal"]);
