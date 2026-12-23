import { linesOf, type Line } from "../../engine/dialogue-engine/lines";

/**
 * 每天第一次打開時的小驚喜：今天的新單字、小星獸昨晚的夢，或一個在家裡做的小挑戰。
 * 不送星星或禮物，獎勵的價值才不會變低；只是讓孩子期待「今天會是什麼」。
 */
export type Surprise =
  | { kind: "word"; index: number }
  | { kind: "dream" | "challenge"; line: Line; emoji: string };

export const SURPRISE_TITLES: Record<Surprise["kind"], string> = {
  word: "今天的新單字",
  dream: "小星獸昨晚的夢",
  challenge: "今天的小挑戰",
};

/** 和 lines.ts 的 dream、challenge 一句對一個 */
const DREAM_EMOJI = ["☁️", "🍦", "🚀", "🐟", "🍬", "🌷", "🦕", "🌈"];
const CHALLENGE_EMOJI = ["🤗", "🔴", "🦘", "❤️", "🥦", "🐰", "☁️", "🖍️"];

const KINDS: readonly Surprise["kind"][] = ["word", "dream", "challenge"];

/** 從某個固定日子算起的第幾天，用當地日期，換時區或夏令時間也不會跳號 */
export const dayNumber = (day: Date): number =>
  Math.round(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);

/**
 * 同一天兩台裝置看到的一樣；三種輪流，同一種裡每次換下一個。
 * 間隔用和長度互質的步數，才會把每一個都輪過一遍。
 */
export function surpriseOn(day: Date, words: number): Surprise {
  const n = dayNumber(day);
  const kind = KINDS[n % KINDS.length]!;
  const round = Math.floor(n / KINDS.length);
  if (kind === "word") return { kind, index: words > 0 ? (round * 37) % words : 0 };
  const lines = linesOf(kind);
  const emoji = kind === "dream" ? DREAM_EMOJI : CHALLENGE_EMOJI;
  const at = (round * 3) % lines.length;
  return { kind, line: lines[at]!, emoji: emoji[at]! };
}
