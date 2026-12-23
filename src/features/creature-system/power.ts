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

/** 裝備都拿到後，每到這些星星數裝備就升一級：光環更亮、守護星星更多、翅膀更大 */
export const GRADES = [100, 150, 200] as const;
/** 每升一級長大一點，最多大這麼多 */
const GROWTH_PER_LEVEL = 0.01;
const MAX_GROWTH = 0.1;

export interface Power {
  level: number;
  /** 這一級已累積幾顆 */
  filled: number;
  needed: number;
  worn: GearId[];
  nextGear?: { gear: Gear; remaining: number };
  /** 裝備等級，0 是剛拿到的樣子，最高 3 */
  grade: number;
  nextGrade?: { remaining: number };
  /** 身體放大的倍數，1–1.1 */
  growth: number;
}

/** 能力只看累計星星，所以扣點不會讓精靈變弱 */
export function powerOf(collected: number): Power {
  const gear = GEAR.find((g) => g.stars > collected);
  const level = Math.floor(collected / STARS_PER_LEVEL) + 1;
  const grade = GRADES.filter((stars) => stars <= collected).length;
  const nextGrade = GRADES.find((stars) => stars > collected);
  return {
    level,
    filled: collected % STARS_PER_LEVEL,
    needed: STARS_PER_LEVEL,
    worn: GEAR.filter((g) => g.stars <= collected).map((g) => g.id),
    ...(gear ? { nextGear: { gear, remaining: gear.stars - collected } } : {}),
    grade,
    ...(nextGrade ? { nextGrade: { remaining: nextGrade - collected } } : {}),
    growth: 1 + Math.min((level - 1) * GROWTH_PER_LEVEL, MAX_GROWTH),
  };
}
