import type { Sticker } from "../../shared/types/game";
import { TOYS } from "../room/toys";
import { TOPICS, topicThings, type Topic } from "../vocabulary/topics";
import { shuffled, type Thing } from "../vocabulary/vocabulary";

/** 玩具都拿完之後才開始，讓孩子一直有下一個目標 */
export const STICKERS_FROM = Math.max(...TOYS.map((toy) => toy.stars));
export const STARS_PER_STICKER = 5;
/** 每次從幾包裡選一包 */
const PACKS = 3;

/** 貼紙簿的一頁，對應「猜猜看」的一個分類 */
export interface StickerPage {
  topic: Topic;
  things: Thing[];
}

/** 還沒有圖的單字先不做成貼紙，補上表情符號後會自動加入 */
const drawable = ({ emoji, color, shape, count, text }: Thing) =>
  (emoji ?? color ?? shape ?? count ?? text) !== undefined;

/** 一張貼紙只放在一頁：排在前面的分類優先，都不屬於的放生活用品 */
export const STICKER_PAGES: readonly StickerPage[] = (() => {
  const homeOf = new Map<string, string>();
  for (const topic of TOPICS) {
    for (const { picture } of topicThings(topic)) if (!homeOf.has(picture)) homeOf.set(picture, topic.id);
  }
  const things = topicThings().filter(drawable);
  return TOPICS.map((topic) => ({
    topic,
    things: things.filter(({ picture }) => (homeOf.get(picture) ?? "things") === topic.id),
  }));
})();

const THINGS = new Map(STICKER_PAGES.flatMap((page) => page.things).map((thing) => [thing.picture, thing]));
export const STICKER_TOTAL = THINGS.size;
export const stickerThing = (picture: string): Thing | undefined => THINGS.get(picture);
export const pageOf = (picture: string): StickerPage | undefined =>
  STICKER_PAGES.find((page) => page.things.some((thing) => thing.picture === picture));

/** 累計這麼多星星時，一共可以拆幾包 */
export const stickersEarned = (collected: number): number =>
  Math.min(STICKER_TOTAL, Math.floor(Math.max(0, collected - STICKERS_FROM) / STARS_PER_STICKER));

export interface StickerProgress {
  /** 還有幾包可以拆 */
  waiting: number;
  /** 再幾顆星星有下一包；還沒開始或全部收集完時為 undefined */
  remaining?: number;
}

export function stickerProgress(collected: number, stickers: readonly Sticker[]): StickerProgress {
  const earned = stickersEarned(collected);
  const waiting = Math.max(0, earned - stickers.length);
  if (collected < STICKERS_FROM || earned === STICKER_TOTAL) return { waiting };
  return { waiting, remaining: STARS_PER_STICKER - ((collected - STICKERS_FROM) % STARS_PER_STICKER) };
}

export interface StickerPack {
  page: StickerPage;
  thing: Thing;
}

/** 每包來自不同的頁，孩子看封面就能選想收集哪一頁；不會拆到重複的 */
export function makePacks(stickers: readonly Sticker[]): StickerPack[] {
  const owned = new Set(stickers.map((s) => s.picture));
  const packs = STICKER_PAGES.flatMap((page) => {
    const [thing] = shuffled(page.things.filter(({ picture }) => !owned.has(picture)));
    return thing ? [{ page, thing }] : [];
  });
  return shuffled(packs).slice(0, PACKS);
}
