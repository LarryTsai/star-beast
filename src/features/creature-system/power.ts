/** 每十顆升一級，和「十個一數」一致 */
const STARS_PER_LEVEL = 10;

export type GearId = "cape" | "aura" | "guardians" | "wings";

export interface Gear {
  id: GearId;
  name: string;
  stars: number;
}

/** 由少到多；一律畫在身體後面，任何角色都能穿 */
export const GEAR: readonly Gear[] = [
  { id: "cape", name: "英雄披風", stars: 5 },
  { id: "aura", name: "星光光環", stars: 25 },
  { id: "guardians", name: "守護星星", stars: 45 },
  { id: "wings", name: "光之翅膀", stars: 75 },
];

export interface Power {
  level: number;
  /** 這一級已累積幾顆 */
  filled: number;
  needed: number;
  worn: GearId[];
  nextGear?: { gear: Gear; remaining: number };
}

/** 能力只看累計星星，所以扣點不會讓精靈變弱 */
export function powerOf(collected: number): Power {
  const gear = GEAR.find((g) => g.stars > collected);
  return {
    level: Math.floor(collected / STARS_PER_LEVEL) + 1,
    filled: collected % STARS_PER_LEVEL,
    needed: STARS_PER_LEVEL,
    worn: GEAR.filter((g) => g.stars <= collected).map((g) => g.id),
    ...(gear ? { nextGear: { gear, remaining: gear.stars - collected } } : {}),
  };
}
