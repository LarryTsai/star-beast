import type { Gift, StarTransaction } from "../../shared/types/game";
import { reversedIds } from "../star-system/starRules";

/** 一共收集過幾顆；扣點不會減少，只有復原加錯的星星才會 */
export function starsCollected(transactions: StarTransaction[]): number {
  return sumOfAdds(transactions, () => true);
}

export function starsCollectedToday(transactions: StarTransaction[], now: Date): number {
  const today = now.toDateString();
  return sumOfAdds(transactions, (t) => new Date(t.createdAt).toDateString() === today);
}

function sumOfAdds(transactions: StarTransaction[], counts: (t: StarTransaction) => boolean) {
  const reversed = reversedIds(transactions);
  return transactions
    .filter((t) => t.type === "ADD" && !reversed.has(t.id) && counts(t))
    .reduce((sum, t) => sum + t.amount, 0);
}

export interface GiftProgress {
  /** 由少到多排列 */
  gifts: Gift[];
  /** 已達標、家長還沒送出 */
  ready: Gift[];
  next?: { gift: Gift; remaining: number };
}

export function giftProgress(collected: number, all: Gift[]): GiftProgress {
  const gifts = [...all].sort((a, b) => a.stars - b.stars);
  const gift = gifts.find((g) => !g.givenAt && g.stars > collected);
  return {
    gifts,
    ready: gifts.filter((g) => !g.givenAt && g.stars <= collected),
    ...(gift ? { next: { gift, remaining: gift.stars - collected } } : {}),
  };
}

const DIGITS = "零一二三四五六七八九";

/** 0–9999 的中文唸法 */
export function numberInChinese(value: number): string {
  if (value < 10) return DIGITS[value]!;
  if (value < 20) return `十${value === 10 ? "" : DIGITS[value - 10]}`;
  let text = "";
  let rest = value;
  for (const [size, unit] of [[1000, "千"], [100, "百"], [10, "十"]] as const) {
    const digit = Math.floor(rest / size);
    rest %= size;
    if (digit > 0) text += (digit === 2 && size >= 100 ? "兩" : DIGITS[digit]) + unit;
    else if (text && !text.endsWith("零") && rest > 0) text += "零";
  }
  return rest > 0 ? text + DIGITS[rest] : text.replace(/零$/, "");
}
