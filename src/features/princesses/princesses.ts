import type { Line } from "../../engine/dialogue-engine/lines";
import type { PrincessRecord } from "../../shared/types/game";

/** 造型依照原本的童話，不模仿動畫電影 */
export interface Princess {
  id: string;
  name: string;
  en: string;
  /** 累計星星達到後會來敲門 */
  stars: number;
}

export interface Dress {
  id: string;
  name: string;
  en: string;
  /** 跟著哪位公主一起來；沒有的要用任務得到的緞帶做，順序就是製作的順序 */
  from?: string;
}

/** 由早到晚，間隔越來越長；語音檔名是 princess-hello-編號，加了新公主要重跑 make-voice.py */
export const PRINCESSES: readonly Princess[] = [
  { id: "snow-white", name: "白雪公主", en: "Snow White", stars: 0 },
  { id: "cinderella", name: "灰姑娘", en: "Cinderella", stars: 25 },
  { id: "rapunzel", name: "萵苣姑娘", en: "Rapunzel", stars: 60 },
  { id: "sleeping-beauty", name: "睡美人", en: "Sleeping Beauty", stars: 100 },
  { id: "mermaid", name: "小美人魚", en: "the Little Mermaid", stars: 150 },
  { id: "thumbelina", name: "拇指姑娘", en: "Thumbelina", stars: 210 },
  { id: "kaguya", name: "輝夜姬", en: "Princess Kaguya", stars: 280 },
  { id: "star", name: "星星公主", en: "the Star Princess", stars: 360 },
];

/** 每件洋裝所有公主都能穿；語音檔名是 dress-編號 */
export const DRESSES: readonly Dress[] = [
  { id: "apple", name: "蘋果", en: "apple", from: "snow-white" },
  { id: "rose", name: "玫瑰", en: "rose", from: "snow-white" },
  { id: "rainbow", name: "彩虹", en: "rainbow", from: "snow-white" },
  { id: "strawberry", name: "草莓", en: "strawberry", from: "snow-white" },
  { id: "snowflake", name: "雪花", en: "snowflake", from: "cinderella" },
  { id: "gold", name: "金色", en: "golden", from: "cinderella" },
  { id: "lavender", name: "薰衣草", en: "purple", from: "rapunzel" },
  { id: "butterfly", name: "蝴蝶", en: "butterfly", from: "rapunzel" },
  { id: "cherry-blossom", name: "櫻花", en: "cherry blossom", from: "sleeping-beauty" },
  { id: "ballet", name: "芭蕾", en: "ballet", from: "sleeping-beauty" },
  { id: "ocean", name: "海洋", en: "ocean", from: "mermaid" },
  { id: "cupcake", name: "蛋糕", en: "cupcake", from: "mermaid" },
  { id: "sunflower", name: "向日葵", en: "sunflower", from: "thumbelina" },
  { id: "forest", name: "森林", en: "forest", from: "thumbelina" },
  { id: "night-sky", name: "星空", en: "starry", from: "kaguya" },
  { id: "plum", name: "梅花", en: "plum blossom", from: "kaguya" },
  { id: "candy", name: "糖果", en: "candy", from: "star" },
  { id: "star-beast", name: "星獸", en: "Star Beast", from: "star" },
  { id: "red-cape", name: "紅斗篷", en: "red cape" },
  { id: "ice-crystal", name: "冰晶", en: "ice crystal" },
  { id: "unicorn", name: "獨角獸", en: "unicorn" },
  { id: "peacock", name: "孔雀", en: "peacock" },
  { id: "swan-lake", name: "天鵝", en: "swan" },
  { id: "desert-jewel", name: "寶石", en: "jewel" },
  { id: "blueberry", name: "藍莓", en: "blueberry" },
  { id: "pajamas", name: "睡覺", en: "bedtime" },
  { id: "raincoat", name: "下雨天", en: "rainy day" },
  { id: "school", name: "上學", en: "school" },
  { id: "christmas", name: "聖誕", en: "Christmas" },
  { id: "halloween", name: "萬聖節", en: "Halloween" },
];

export const princessById = (id: string): Princess | undefined => PRINCESSES.find((p) => p.id === id);

/** 跟在小星獸身邊的公主：最後一次選的那位 */
export const companionOf = (records: readonly PrincessRecord[]): PrincessRecord | undefined =>
  records.reduce<PrincessRecord | undefined>(
    (latest, r) => (latest && latest.pickedAt >= r.pickedAt ? latest : r),
    undefined,
  );

/** 首頁和我的家同時能有幾位公主；太多會擋住小星獸 */
export const HOME_PRINCESSES = 2;
export const ROOM_PRINCESSES = 3;

/** 最近在衣櫥選過的幾位一起陪著小星獸，最新選的排第一 */
export const companionsOf = (records: readonly PrincessRecord[], count: number): PrincessRecord[] =>
  [...records].sort((a, b) => b.pickedAt.localeCompare(a.pickedAt)).slice(0, count);

export interface PrincessProgress {
  /** 正在敲門的公主；一天最多一位，明天才會期待誰要來 */
  knocking?: Princess;
  /** 下一位要來的公主；全部都來了就沒有 */
  next?: Princess;
  /** 還差幾顆；0 代表星星夠了，明天就會來 */
  remaining?: number;
}

export function princessProgress(
  collected: number,
  records: readonly PrincessRecord[],
  now: Date,
): PrincessProgress {
  const next = PRINCESSES.find((p) => !records.some((r) => r.princessId === p.id));
  if (!next) return {};
  const today = now.toDateString();
  const cameToday = records.some((r) => new Date(r.arrivedAt).toDateString() === today);
  if (next.stars <= collected && !cameToday) return { knocking: next, next };
  return { next, remaining: Math.max(0, next.stars - collected) };
}

export const helloLine = ({ id, name, en }: Princess): Line => ({
  id: `princess-hello-${id}`,
  text: `Hello! I'm ${en}!\n你好，我是${name}！`,
});
export const dressLine = ({ id, name, en }: Dress): Line => ({
  id: `dress-${id}`,
  text: `I love my ${en} dress!\n我好喜歡${name}洋裝！`,
});

export type PrincessMove = "walk" | "dance" | "twirl" | "wave" | "curtsy" | "hug";

/** 摸公主時說的話；join 是小星獸一起做的動作 */
export const PRINCESS_CHAT: readonly { line: Line; move: PrincessMove; join?: "dance" | "hug" }[] = [
  { line: { id: "princess-chat-1", text: "Let's dance together!\n我們一起跳舞吧！" }, move: "dance", join: "dance" },
  { line: { id: "princess-chat-2", text: "You are so kind!\n你好善良！" }, move: "curtsy" },
  { line: { id: "princess-chat-3", text: "I love it here!\n我好喜歡這裡！" }, move: "twirl" },
  { line: { id: "princess-chat-4", text: "Can I have a hug?\n可以抱一下嗎？" }, move: "hug", join: "hug" },
];
