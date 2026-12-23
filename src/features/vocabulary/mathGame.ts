import type { Line } from "../../engine/dialogue-engine/lines";
import { QUESTIONS_PER_GAME, type Question } from "./findGame";
import type { Topic } from "./topics";
import { shuffled, type Thing } from "./vocabulary";

/** 「猜猜看」的加減法分類；題目由程式產生，不在 words.json 裡 */
export const MATH_TOPIC: Topic = { id: "math", name: "加加減減", emoji: "➕", groups: [] };

/** 答案和選項都在這個範圍裡 */
export const LOWEST = 1;
export const HIGHEST = 10;
/** 一次最多跑進來或離開幾個，三歲孩子也看得出來 */
export const MOST_CHANGE = 3;
/** 選項是幾個東西時，最多畫幾個；更多就改用數字，卡片才數得清楚 */
export const MOST_DRAWN = 6;
/** 答案不超過這個時，選項都在 MOST_DRAWN 以內，一定畫成東西讓孩子數 */
export const DRAWN_ANSWER = 4;

export type MathMove = "add" | "take";

/** 題目裡的東西；語音檔名是「math-add-名稱」和「math-take-名稱」 */
interface MathItem {
  id: string;
  emoji: string;
  zh: string;
  /** 量詞 */
  unit: string;
  /** 離開的樣子：飛走、游走或被吃掉 */
  leave: "fly" | "swim" | "eaten";
  add: [en: string, zh: string];
  take: [en: string, zh: string];
}

export const MATH_ITEMS: readonly MathItem[] = [
  {
    id: "apple", emoji: "🍎", zh: "蘋果", unit: "顆", leave: "eaten",
    add: ["More apples are coming! How many apples now?", "又來了幾顆蘋果，現在有幾顆？"],
    take: ["Some apples are eaten! How many apples are left?", "有蘋果被吃掉了，還剩幾顆？"],
  },
  {
    id: "bird", emoji: "🐦", zh: "小鳥", unit: "隻", leave: "fly",
    add: ["More birds fly in! How many birds now?", "又飛來幾隻小鳥，現在有幾隻？"],
    take: ["Some birds fly away! How many birds are left?", "有小鳥飛走了，還剩幾隻？"],
  },
  {
    id: "fish", emoji: "🐟", zh: "小魚", unit: "條", leave: "swim",
    add: ["More fish swim in! How many fish now?", "又游來幾條小魚，現在有幾條？"],
    take: ["Some fish swim away! How many fish are left?", "有小魚游走了，還剩幾條？"],
  },
  {
    id: "cookie", emoji: "🍪", zh: "餅乾", unit: "片", leave: "eaten",
    add: ["Here are more cookies! How many cookies now?", "又多了幾片餅乾，現在有幾片？"],
    take: ["Some cookies are eaten! How many cookies are left?", "有餅乾被吃掉了，還剩幾片？"],
  },
  {
    id: "balloon", emoji: "🎈", zh: "氣球", unit: "顆", leave: "fly",
    add: ["Here come more balloons! How many balloons now?", "又來了幾顆氣球，現在有幾顆？"],
    take: ["Some balloons fly away! How many balloons are left?", "有氣球飛走了，還剩幾顆？"],
  },
  {
    id: "duck", emoji: "🦆", zh: "鴨子", unit: "隻", leave: "swim",
    add: ["More ducks swim in! How many ducks now?", "又游來幾隻鴨子，現在有幾隻？"],
    take: ["Some ducks swim away! How many ducks are left?", "有鴨子游走了，還剩幾隻？"],
  },
];

/** 題目要演出來的故事：一開始有 start 個，接著跑進來或離開 change 個 */
export interface MathStory {
  move: MathMove;
  start: number;
  change: number;
  emoji: string;
  leave: MathItem["leave"];
}

export const resultOf = ({ move, start, change }: Pick<MathStory, "move" | "start" | "change">) =>
  move === "add" ? start + change : start - change;

/** 數字 6 和 9 倒過來一樣，不放在同一題 */
const confusing = (a: number, b: number) => Math.abs(a - b) < 2 || [a, b].sort().join() === "6,9";

/** 和答案一起放的兩個數字：彼此至少差 2，盡量靠近答案才需要真的數；都不超過 highest */
export function choicesFor(answer: number, highest = HIGHEST): number[] {
  const fits = (n: number, chosen: number[]) => n !== answer && chosen.every((c) => !confusing(c, n));
  const near = shuffled(Array.from({ length: highest - LOWEST + 1 }, (_, i) => i + LOWEST)).sort(
    (a, b) => Math.min(Math.abs(a - answer), 4) - Math.min(Math.abs(b - answer), 4),
  );
  const chosen = [answer];
  for (const n of near) if (chosen.length < 3 && fits(n, chosen)) chosen.push(n);
  return shuffled(chosen);
}

/** 所有可以出的題：答案在 1 到 10 之間，減法不會減到沒有 */
function allStories(move: MathMove): Pick<MathStory, "move" | "start" | "change">[] {
  const stories = [];
  for (let start = LOWEST; start <= HIGHEST; start++) {
    for (let change = 1; change <= MOST_CHANGE; change++) {
      const story = { move, start, change };
      const result = resultOf(story);
      if (result >= LOWEST && result <= HIGHEST) stories.push(story);
    }
  }
  return stories;
}

const NUMBER_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

function choiceThing(n: number, item: MathItem, drawn: boolean): Thing {
  return {
    picture: `math-${n}`,
    // 畫成幾個東西，或直接寫數字
    ...(drawn ? { count: n, emoji: item.emoji } : { text: String(n) }),
    group: "counting",
    name: `${n} ${item.unit}`,
    question: { id: "", text: "" },
    answer: { id: "", text: "" },
  };
}

/** 數字都不超過這個的算簡單題，選項通常畫得出來，小小孩也數得清楚 */
export const SMALL = 5;
export const isSmall = (story: Pick<MathStory, "move" | "start" | "change">) => Math.max(story.start, resultOf(story)) <= SMALL;

/** 從一種算法挑 count 題，一半是簡單題 */
function pick(move: MathMove, count: number) {
  const all = shuffled(allStories(move));
  const small = all.filter(isSmall).slice(0, Math.ceil(count / 2));
  return [...small, ...all.filter((story) => !small.includes(story)).slice(0, count - small.length)];
}

/** 一輪加減法：加法和減法各一半，一半是簡單題，題目不重複，相鄰兩題換不同東西 */
export function makeMathGame(): Question[] {
  const half = QUESTIONS_PER_GAME / 2;
  const picked = shuffled([...pick("add", half), ...pick("take", QUESTIONS_PER_GAME - half)]);
  let last: MathItem | undefined;
  return picked.map((story) => {
    const item = shuffled(MATH_ITEMS).find((one) => one !== last)!;
    last = item;
    const answer = resultOf(story);
    const numbers = choicesFor(answer, answer <= DRAWN_ANSWER ? MOST_DRAWN : HIGHEST);
    const drawn = Math.max(...numbers) <= MOST_DRAWN;
    const [en, zh] = item[story.move];
    const word = story.move === "add" ? "加" : "減";
    const question: Line = { id: `math-${story.move}-${item.id}`, text: `${en}\n${zh}` };
    // 答對時唸數字，字幕用中文說出算式
    const said: Line = {
      id: `number-${answer}`,
      text: `${NUMBER_WORDS[answer]}!\n${story.start} ${item.unit}${word} ${story.change} ${item.unit}，是 ${answer} ${item.unit}！`,
    };
    const choices = numbers.map((n) => {
      const thing = choiceThing(n, item, drawn);
      return n === answer ? { ...thing, question, answer: said } : thing;
    });
    return {
      target: choices.find((thing) => thing.picture === `math-${answer}`)!,
      choices,
      story: { ...story, emoji: item.emoji, leave: item.leave },
    };
  });
}

/** 題目要錄的英文語音，給 lines-en.json 對照用 */
export const mathLines = (): Line[] =>
  MATH_ITEMS.flatMap((item) =>
    (["add", "take"] as const).map((move) => ({ id: `math-${move}-${item.id}`, text: `${item[move][0]}\n${item[move][1]}` })),
  );
