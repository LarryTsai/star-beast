// 由 scripts/cut-princess.py 產生，不要手動修改
import type { ImageSourcePropType } from "react-native";
import type { Box } from "../creature/Part";

export interface Piece {
  source: ImageSourcePropType;
  /** 在 240x220 畫布上的位置 */
  box: Box;
}

export const ARMS: { L: Piece; R: Piece } = {
  L: { source: require("../../../public/princesses/arm-l.webp"), box: [69.95, 120.65, 26.65, 29.89] },
  R: { source: require("../../../public/princesses/arm-r.webp"), box: [144.1, 120.65, 26.88, 29.89] },
};

export const HEADS: Record<string, Piece> = {
  cinderella: { source: require("../../../public/princesses/cinderella.webp"), box: [75.51, 2.71, 88.97, 102.41] },
  kaguya: { source: require("../../../public/princesses/kaguya.webp"), box: [66.25, 5.03, 108.2, 134.85] },
  mermaid: { source: require("../../../public/princesses/mermaid.webp"), box: [50.26, 2.71, 115.85, 136.7] },
  rapunzel: { source: require("../../../public/princesses/rapunzel.webp"), box: [70.65, 5.26, 98.24, 168.21] },
  "sleeping-beauty": { source: require("../../../public/princesses/sleeping-beauty.webp"), box: [65.32, 10.36, 109.36, 98.01] },
  "snow-white": { source: require("../../../public/princesses/snow-white.webp"), box: [66.94, 5.03, 106.35, 102.18] },
  star: { source: require("../../../public/princesses/star.webp"), box: [62.54, 3.64, 115.39, 104.03] },
  thumbelina: { source: require("../../../public/princesses/thumbelina.webp"), box: [62.54, 1.09, 114.69, 106.35] },
};

export const BODIES: Record<string, Piece> = {
  apple: { source: require("../../../public/princesses/dress-apple.webp"), box: [69.95, 92.15, 100.33, 113.3] },
  ballet: { source: require("../../../public/princesses/dress-ballet.webp"), box: [68.79, 92.15, 102.41, 113.3] },
  blueberry: { source: require("../../../public/princesses/dress-blueberry.webp"), box: [65.32, 92.15, 109.13, 113.3] },
  butterfly: { source: require("../../../public/princesses/dress-butterfly.webp"), box: [65.55, 92.15, 109.13, 113.3] },
  candy: { source: require("../../../public/princesses/dress-candy.webp"), box: [66.48, 92.15, 107.05, 113.3] },
  "cherry-blossom": { source: require("../../../public/princesses/dress-cherry-blossom.webp"), box: [65.55, 92.15, 109.13, 113.3] },
  christmas: { source: require("../../../public/princesses/dress-christmas.webp"), box: [65.55, 92.15, 109.59, 113.3] },
  cupcake: { source: require("../../../public/princesses/dress-cupcake.webp"), box: [68.56, 92.15, 103.8, 113.3] },
  "desert-jewel": { source: require("../../../public/princesses/dress-desert-jewel.webp"), box: [66.94, 92.15, 106.58, 113.3] },
  forest: { source: require("../../../public/princesses/dress-forest.webp"), box: [66.71, 92.15, 106.58, 113.3] },
  gold: { source: require("../../../public/princesses/dress-gold.webp"), box: [65.32, 92.15, 110.29, 113.3] },
  halloween: { source: require("../../../public/princesses/dress-halloween.webp"), box: [64.62, 92.15, 110.98, 113.3] },
  "ice-crystal": { source: require("../../../public/princesses/dress-ice-crystal.webp"), box: [65.55, 92.15, 108.9, 113.3] },
  lavender: { source: require("../../../public/princesses/dress-lavender.webp"), box: [66.01, 92.15, 108.67, 113.3] },
  "night-sky": { source: require("../../../public/princesses/dress-night-sky.webp"), box: [65.55, 92.15, 108.9, 113.3] },
  ocean: { source: require("../../../public/princesses/dress-ocean.webp"), box: [65.55, 92.15, 109.13, 113.3] },
  pajamas: { source: require("../../../public/princesses/dress-pajamas.webp"), box: [71.57, 92.15, 97.55, 113.3] },
  peacock: { source: require("../../../public/princesses/dress-peacock.webp"), box: [66.94, 92.15, 106.35, 113.3] },
  plum: { source: require("../../../public/princesses/dress-plum.webp"), box: [68.33, 92.15, 103.8, 113.3] },
  rainbow: { source: require("../../../public/princesses/dress-rainbow.webp"), box: [66.48, 92.15, 107.28, 113.3] },
  raincoat: { source: require("../../../public/princesses/dress-raincoat.webp"), box: [72.04, 92.15, 96.16, 113.3] },
  "red-cape": { source: require("../../../public/princesses/dress-red-cape.webp"), box: [69.03, 92.15, 101.95, 113.3] },
  rose: { source: require("../../../public/princesses/dress-rose.webp"), box: [65.09, 92.15, 110.29, 113.3] },
  school: { source: require("../../../public/princesses/dress-school.webp"), box: [66.94, 92.15, 106.12, 113.3] },
  snowflake: { source: require("../../../public/princesses/dress-snowflake.webp"), box: [67.17, 92.15, 106.12, 113.07] },
  "star-beast": { source: require("../../../public/princesses/dress-star-beast.webp"), box: [65.78, 92.15, 108.44, 113.3] },
  strawberry: { source: require("../../../public/princesses/dress-strawberry.webp"), box: [72.27, 92.15, 95.69, 113.3] },
  sunflower: { source: require("../../../public/princesses/dress-sunflower.webp"), box: [65.78, 92.15, 108.67, 113.3] },
  "swan-lake": { source: require("../../../public/princesses/dress-swan-lake.webp"), box: [65.78, 92.15, 107.97, 113.3] },
  unicorn: { source: require("../../../public/princesses/dress-unicorn.webp"), box: [63.23, 92.15, 113.53, 113.3] },
};

/** 閉上的眼睛，蓋在任何一位公主臉上 */
export const EYES_CLOSED: Piece = { source: require("../../../public/princesses/eyes-closed.webp"), box: [88.49, 62.96, 63.72, 24.1] };

/** 已經有正式圖的洋裝；其他的是換顏色代替，畫面會加上圖案 */
export const DRAWN: ReadonlySet<string> = new Set(["apple", "ballet", "blueberry", "butterfly", "candy", "cherry-blossom", "christmas", "cupcake", "desert-jewel", "forest", "gold", "halloween", "ice-crystal", "lavender", "night-sky", "ocean", "pajamas", "peacock", "plum", "rainbow", "raincoat", "red-cape", "rose", "school", "snowflake", "star-beast", "strawberry", "sunflower", "swan-lake", "unicorn"]);
