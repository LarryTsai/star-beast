import type { NumberRange } from "../../shared/types/game";
import { QUESTIONS_PER_GAME, type Question } from "./findGame";
import type { Topic } from "./topics";
import { shuffled, type Thing } from "./vocabulary";

/** 「猜猜看」的聽數字分類：精靈用英文唸一個數字，孩子選出那個數字；範圍由家長設定 */
export const NUMBER_TOPIC: Topic = { id: "listen", name: "聽數字", emoji: "👂", groups: [] };

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

/** 英文唸法，和 make-voice.py 產生 number-N 錄音的寫法一樣，例如 Twenty-one */
export function numberWords(n: number): string {
  const words =
    n < 20
      ? ONES[n]!
      : n < 100
        ? TENS[Math.floor(n / 10)]! + (n % 10 === 0 ? "" : `-${ONES[n % 10]}`)
        : `${ONES[Math.floor(n / 100)]} hundred` + (n % 100 === 0 ? "" : ` and ${numberWords(n % 100).toLowerCase()}`);
  return words[0]!.toUpperCase() + words.slice(1);
}

/** 倒過來看會變成另一個數字：6 和 9、16 和 91、68 和 89 */
const FLIPPED: Record<string, string> = { "0": "0", "1": "1", "6": "9", "8": "8", "9": "6" };
function flipped(n: number): number | undefined {
  const digits = [...String(n)].reverse().map((d) => FLIPPED[d]);
  return digits.every((d) => d !== undefined) ? Number(digits.join("")) : undefined;
}

/**
 * 兩個數字放在同一題容易搞混：相差不到 2、聽起來像（13 和 30、14 和 40）、
 * 數字順序相反（12 和 21），或倒過來看一樣（6 和 9）。
 */
export function confusing(a: number, b: number): boolean {
  if (Math.abs(a - b) < 2) return true;
  const [small, big] = a < b ? [a, b] : [b, a];
  if (small >= 13 && small <= 19 && big === (small - 10) * 10) return true;
  const reversed = (n: number) => Number([...String(n)].reverse().join(""));
  if (small >= 10 && reversed(small) === big) return true;
  return flipped(small) === big || flipped(big) === small;
}

/**
 * 和答案一起放的兩個數字：都在範圍內、三個彼此不會搞混；
 * 盡量靠近答案，孩子才要真的聽，但答案不會總是在中間。
 */
export function numberChoices(answer: number, { from, to }: NumberRange): number[] {
  const near = Math.max(4, Math.round((to - from) / 5));
  const candidates = shuffled(Array.from({ length: to - from + 1 }, (_, i) => i + from)).sort(
    (a, b) => Math.min(Math.abs(a - answer), near) - Math.min(Math.abs(b - answer), near),
  );
  const chosen = [answer];
  for (const n of candidates) {
    if (chosen.length === 3) break;
    if (chosen.every((c) => !confusing(c, n))) chosen.push(n);
  }
  return shuffled(chosen);
}

/** 一輪要問的數字：範圍夠大時不重複，太小時全部問過才重複，相鄰兩題不一樣 */
export function numbersToAsk({ from, to }: NumberRange, count = QUESTIONS_PER_GAME): number[] {
  const all = Array.from({ length: to - from + 1 }, (_, i) => i + from);
  const asked: number[] = [];
  while (asked.length < count) {
    const round = shuffled(all);
    // 新的一輪不要從上一題的數字開始
    if (round[0] === asked.at(-1)) round.push(round.shift()!);
    asked.push(...round);
  }
  return asked.slice(0, count);
}

const ASK = "Listen!\n聽聽看，是哪個數字？";

export function makeNumberGame(range: NumberRange): Question[] {
  return numbersToAsk(range).map((answer) => {
    const said = numberWords(answer);
    const choices: Thing[] = numberChoices(answer, range).map((n) => ({
      picture: `number-${n}`,
      text: String(n),
      group: "digits",
      name: String(n),
      // 只有答案會被問到；題目唸數字，泡泡不寫出是哪個數字
      question: { id: `number-${answer}`, text: ASK },
      answer: { id: `number-${answer}`, text: `${said}!\n對了，就是 ${answer}！` },
    }));
    return { target: choices.find((c) => c.text === String(answer))!, choices };
  });
}
