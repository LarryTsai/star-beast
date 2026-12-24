import type { Line } from "../../engine/dialogue-engine/lines";
import type { ActionId } from "../creature-system/actions";
import { shuffled } from "../vocabulary/vocabulary";

/** 可以餵小寵物的東西；id 也是單字圖的名稱 */
export interface Food {
  id: string;
  name: string;
}

export const FOODS: readonly Food[] = [
  { id: "worm", name: "蚯蚓" },
  { id: "carrot", name: "紅蘿蔔" },
  { id: "fish", name: "魚" },
  { id: "berry", name: "莓果" },
  { id: "flower", name: "花" },
  { id: "apple", name: "蘋果" },
  { id: "leaf", name: "葉子" },
];

/** 每隻小寵物最愛吃的 */
const FAVORITES: Record<string, string> = {
  chick: "worm",
  bunny: "carrot",
  penguin: "fish",
  fox: "berry",
  turtle: "flower",
  hedgehog: "apple",
  owl: "fish",
  dino: "leaf",
};

export const favoriteOf = (petId: string): Food | undefined => FOODS.find(({ id }) => id === FAVORITES[petId]);

const CHOICES = 3;

/** 猜猜牠愛吃什麼：最愛的一樣，加上別的，順序打散 */
export function foodChoices(petId: string): Food[] {
  const favorite = favoriteOf(petId);
  if (!favorite) return [];
  const others = shuffled(FOODS.filter((food) => food !== favorite)).slice(0, CHOICES - 1);
  return shuffled([favorite, ...others]);
}

/** 猜對了，開心吃掉 */
export const eatLine = ({ id, name }: Food): Line => ({ id: `pet-eat-${id}`, text: `好好吃！我最愛吃${name}了！` });
/** 猜錯了，有禮貌地說不用，可以再猜 */
export const refuseLine = ({ id, name }: Food): Line => ({ id: `pet-refuse-${id}`, text: `${name}？不用了，謝謝！` });

export type PetGameId = "jump" | "spin" | "race";

/** 小寵物和小星獸一起玩的遊戲，輪流玩 */
export interface PetGame {
  id: PetGameId;
  line: Line;
  /** 小星獸同時做的動作 */
  action: ActionId;
}

export const PET_GAMES: readonly PetGame[] = [
  { id: "jump", action: "celebrate", line: { id: "pet-play-jump", text: "我們一起跳！一、二、三，跳！" } },
  { id: "spin", action: "dance", line: { id: "pet-play-spin", text: "轉圈圈，轉呀轉！" } },
  { id: "race", action: "chaseStar", line: { id: "pet-play-race", text: "我們來賽跑！預備，跑！" } },
];
