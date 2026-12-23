import type { PetRecord, StarTransaction } from "../../shared/types/game";
import { habitOfReason } from "../habits/habits";
import { dayOf } from "../princesses/quests";
import { reversedIds } from "../star-system/starRules";

/** 星星蛋孵出來的小寵物；有圖之前先用表情符號 */
export interface Pet {
  id: string;
  name: string;
  emoji: string;
}

/** 照順序孵出來，全部孵完再從頭開始 */
export const PETS: readonly Pet[] = [
  { id: "chick", name: "小雞", emoji: "🐥" },
  { id: "bunny", name: "小兔子", emoji: "🐰" },
  { id: "penguin", name: "小企鵝", emoji: "🐧" },
  { id: "fox", name: "小狐狸", emoji: "🦊" },
  { id: "turtle", name: "小烏龜", emoji: "🐢" },
  { id: "hedgehog", name: "小刺蝟", emoji: "🦔" },
  { id: "owl", name: "小貓頭鷹", emoji: "🦉" },
  { id: "dino", name: "小恐龍", emoji: "🦕" },
];

/** 做到好習慣的天數，滿這麼多天蛋就可以孵 */
export const EGG_DAYS = 5;

export const petById = (id: string): Pet | undefined => PETS.find((pet) => pet.id === id);

/** 第幾顆蛋（從 1 開始）會孵出誰 */
export const petOfEgg = (egg: number): Pet => PETS[(egg - 1) % PETS.length]!;

/**
 * 做到至少一個好習慣的日子；一天做幾個都只算一天，孩子不必一次做很多。
 * 沒做的日子不會扣，蛋只會停著等。被復原的不算。
 */
export function habitDays(transactions: readonly StarTransaction[]): string[] {
  const reversed = reversedIds([...transactions]);
  const days = transactions
    .filter((t) => t.type === "ADD" && !reversed.has(t.id) && habitOfReason(t.reason) !== undefined)
    .map((t) => dayOf(new Date(t.createdAt)));
  return [...new Set(days)].sort();
}

export interface EggState {
  /** 這是第幾顆蛋 */
  egg: number;
  /** 長大了幾天，0 到 EGG_DAYS */
  grown: number;
  /** 長滿了，等孩子來敲 */
  ready: boolean;
  /** 今天已經長大過，再做習慣也不會變 */
  grewToday: boolean;
  /** 會孵出來的小寵物 */
  pet: Pet;
}

export function eggState(transactions: readonly StarTransaction[], pets: readonly PetRecord[], now: Date): EggState {
  const days = habitDays(transactions);
  const egg = pets.length + 1;
  // 上一顆蛋長滿以後才做的日子，留給下一顆
  const grown = Math.min(EGG_DAYS, Math.max(0, days.length - pets.length * EGG_DAYS));
  return { egg, grown, ready: grown === EGG_DAYS, grewToday: days.includes(dayOf(now)), pet: petOfEgg(egg) };
}

/** 最近孵出來的排前面 */
export const newestPets = (pets: readonly PetRecord[], count: number): PetRecord[] =>
  [...pets].sort((a, b) => b.egg - a.egg).slice(0, count);
