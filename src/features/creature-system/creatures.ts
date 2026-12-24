import { STARTER_CREATURE_ID } from "../../shared/constants/defaults";
import type { Creature, CreatureAttribute, GameProfile, GameSettings } from "../../shared/types/game";

/** 名稱與介紹為暫定，正式角色定案後在此調整 */
export const CREATURES: readonly Creature[] = [
  { id: STARTER_CREATURE_ID, name: "小星獸", description: "剛認識你的小夥伴", stage: 0 },
  {
    id: "lightning-1",
    name: "雷光獸",
    description: "跑得好快，又勇敢！",
    attribute: "LIGHTNING",
    stage: 1,
  },
  {
    id: "starlight-1",
    name: "星光獸",
    description: "溫柔聰明，會魔法！",
    attribute: "STAR",
    stage: 1,
  },
  {
    id: "lightning-2",
    name: "雷霆獸",
    description: "雷聲隆隆，勇敢保護大家！",
    attribute: "LIGHTNING",
    stage: 2,
    from: "lightning-1",
  },
  {
    id: "starlight-2",
    name: "星耀獸",
    description: "閃閃發光，帶著星星飛翔！",
    attribute: "STAR",
    stage: 2,
    from: "starlight-1",
  },
  {
    id: "lightning-3",
    name: "雷帝獸",
    description: "張開金色翅膀，雷電都聽牠的！",
    attribute: "LIGHTNING",
    stage: 3,
    from: "lightning-2",
  },
  {
    id: "starlight-3",
    name: "星皇獸",
    description: "戴著月亮皇冠，守護整片星空！",
    attribute: "STAR",
    stage: 3,
    from: "starlight-2",
  },
];

/** 取過名字就用名字，否則用型態名稱 */
export const petNameOf = ({ profile, settings }: { profile: GameProfile; settings: GameSettings }) =>
  settings.petName || creatureById(profile.currentCreatureId).name;

/** 只在串門子出現，不列入圖鑑 */
export const VISITORS: readonly Creature[] = [
  { id: "visitor-forest", name: "葉葉獸", description: "愛玩樹葉", attribute: "FOREST", stage: 1 },
  { id: "visitor-water", name: "泡泡獸", description: "愛吐泡泡", attribute: "WATER", stage: 1 },
];

export const ATTRIBUTE_NAMES: Record<CreatureAttribute, string> = {
  LIGHTNING: "雷電系",
  STAR: "星光系",
  FOREST: "森林系",
  WATER: "水系",
};

export const creatureById = (id: string): Creature =>
  CREATURES.find((creature) => creature.id === id) ?? CREATURES[0]!;

/** 這個階段可以變成誰；第二階段以後只能沿著自己的屬性進化 */
export const branchesOf = (stage: number, fromId?: string): Creature[] =>
  CREATURES.filter((creature) => creature.stage === stage && (!creature.from || creature.from === fromId));
