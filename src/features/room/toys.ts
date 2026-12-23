import type { RoomItem } from "../../shared/types/game";

export interface Toy {
  id: string;
  name: string;
  /** 累計星星達到後，禮物盒會出現 */
  stars: number;
  /** 預設位置：x 為中心、y 為底部，皆為房間寬高的百分比 */
  x: number;
  y: number;
  /** 寬度，佔房間短邊的百分比；越後面的玩具越大 */
  size: number;
}

/** 由少到多；新玩具加在最後面 */
export const TOYS: readonly Toy[] = [
  { id: "ball", name: "皮球", stars: 3, x: 14, y: 97, size: 13 },
  { id: "balloon", name: "氣球", stars: 10, x: 90, y: 44, size: 16 },
  { id: "blocks", name: "積木", stars: 20, x: 88, y: 97, size: 18 },
  { id: "teddy", name: "小熊", stars: 30, x: 10, y: 80, size: 20 },
  { id: "car", name: "小汽車", stars: 40, x: 32, y: 99, size: 20 },
  { id: "robot", name: "機器人", stars: 50, x: 91, y: 80, size: 22 },
  { id: "train", name: "小火車", stars: 60, x: 66, y: 99, size: 25 },
  { id: "piano", name: "小鋼琴", stars: 70, x: 24, y: 70, size: 25 },
  { id: "tent", name: "小帳篷", stars: 80, x: 76, y: 70, size: 29 },
  { id: "rocket", name: "火箭", stars: 90, x: 50, y: 66, size: 30 },
  { id: "slide", name: "溜滑梯", stars: 100, x: 14, y: 68, size: 33 },
  { id: "castle", name: "大城堡", stars: 120, x: 85, y: 67, size: 37 },
];

/** 首頁草地只擺最近拿到的幾個，其他的在「我的家」 */
export const HOME_TOYS = 3;

export const newestToys = (room: RoomItem[], count = HOME_TOYS): RoomItem[] =>
  [...room].sort((a, b) => b.openedAt.localeCompare(a.openedAt)).slice(0, count);

export const toyById = (id: string): Toy | undefined => TOYS.find((toy) => toy.id === id);

/** 星星已經夠、還沒打開的玩具 */
export function waitingToys(collected: number, room: RoomItem[]): Toy[] {
  return TOYS.filter((toy) => toy.stars <= collected && !room.some((r) => r.toyId === toy.id));
}

export function nextToy(collected: number): { toy: Toy; remaining: number } | undefined {
  const toy = TOYS.find((t) => t.stars > collected);
  return toy && { toy, remaining: toy.stars - collected };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** 玩具不會被拖到房間外找不到 */
export const insideRoom = (x: number, y: number) => ({
  x: clamp(Math.round(x * 10) / 10, 5, 95),
  y: clamp(Math.round(y * 10) / 10, 18, 100),
});
