import type { Line, LinePart } from "../../engine/dialogue-engine/lines";
import { QUESTIONS_PER_GAME, type Question } from "./findGame";
import { numberChoices, numberWords } from "./numberGame";
import type { Topic } from "./topics";
import { shuffled, type Thing } from "./vocabulary";

/** 「猜猜看」的加減法分類；題目由程式產生，不在 words.json 裡 */
export const MATH_TOPIC: Topic = { id: "math", name: "加加減減", emoji: "➕", groups: [] };

/** 答案和選項都在這個範圍裡 */
export const LOWEST = 1;
export const HIGHEST = 10;
/** 一次最多加或減幾個，三歲孩子也看得出來 */
export const MOST_CHANGE = 3;
/** 選項最多畫幾個東西；更多就只寫數字，卡片才看得清楚 */
export const MOST_DRAWN = 6;
/** 答案不超過這個時，選項都在 MOST_DRAWN 以內，一定畫出來讓孩子數 */
export const DRAWN_ANSWER = 4;

export type MathMove = "add" | "take";

/** 題目裡的東西；id 也是圖的名稱，語音檔名是「math-count-名稱-數量」和「math-ask-名稱」 */
export interface MathItem {
  id: string;
  emoji: string;
  /** 英文的一個和很多個 */
  one: string;
  many: string;
  zh: string;
  /** 量詞 */
  unit: string;
}

export const MATH_ITEMS: readonly MathItem[] = [
  { id: "apple", emoji: "🍎", one: "apple", many: "apples", zh: "蘋果", unit: "顆" },
  { id: "bird", emoji: "🐦", one: "bird", many: "birds", zh: "小鳥", unit: "隻" },
  { id: "fish", emoji: "🐟", one: "fish", many: "fish", zh: "魚", unit: "隻" },
  { id: "cookie", emoji: "🍪", one: "cookie", many: "cookies", zh: "餅乾", unit: "片" },
  { id: "balloon", emoji: "🎈", one: "balloon", many: "balloons", zh: "氣球", unit: "顆" },
  { id: "duck", emoji: "🦆", one: "duck", many: "ducks", zh: "鴨子", unit: "隻" },
];

/** 一條算式：start 個加上或減掉 change 個 */
export interface MathStory {
  move: MathMove;
  start: number;
  change: number;
  item: MathItem;
}

/** 每一段說多久；說完停一下再換下一段，孩子跟得上 */
const COUNT_MS = 1700;
const SIGN_MS = 1200;

const countPart = (n: number, item: MathItem): LinePart => ({
  id: `math-count-${item.id}-${n}`,
  text: `${numberWords(n)} ${n === 1 ? item.one : item.many}`,
  ms: COUNT_MS,
});
const SIGN: Record<MathMove, LinePart> = {
  add: { id: "math-plus", text: "plus", ms: SIGN_MS },
  take: { id: "math-minus", text: "minus", ms: SIGN_MS },
};
const EQUALS: LinePart = { id: "math-equals", text: "equals", ms: SIGN_MS };
const askPart = (item: MathItem): LinePart => ({ id: `math-ask-${item.id}`, text: `equals how many ${item.many}?`, ms: COUNT_MS });

/** 問題的每一段，順序和畫面上的算式一樣：第一組、加或減、第二組、問號 */
export const ASK_STEP = { start: 0, sign: 1, change: 2, result: 3 } as const;
/** 答對時說「等於」和答案 */
export const ANSWER_STEP = { equals: 0, result: 1 } as const;

const sentence = (parts: readonly LinePart[]) =>
  parts.map(({ text }, i) => (i === 0 ? text : text[0]!.toLowerCase() + text.slice(1))).join(" ");

export const resultOf = ({ move, start, change }: Pick<MathStory, "move" | "start" | "change">) =>
  move === "add" ? start + change : start - change;

/** 和答案一起放的兩個數字：彼此不會搞混，盡量靠近答案才需要真的數；都不超過 highest */
export const choicesFor = (answer: number, highest = HIGHEST): number[] =>
  numberChoices(answer, { from: LOWEST, to: highest });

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

function choiceThing(n: number, item: MathItem, drawn: boolean): Thing {
  return {
    picture: `math-${n}`,
    // 卡片上一定有數字；數量少時上面再畫出來，和算式一樣圖和數字放在一起
    text: String(n),
    ...(drawn && { count: n, counted: item.id, emoji: item.emoji }),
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
    const word = story.move === "add" ? "加" : "減";
    const { unit, zh } = item;
    const left = [countPart(story.start, item), SIGN[story.move], countPart(story.change, item)];
    const formula = `${story.start} ${unit}${zh}${word} ${story.change} ${unit}`;
    const asked = [...left, askPart(item)];
    const question: Line = {
      id: `math-${story.move}-${item.id}-${story.start}-${story.change}`,
      text: `${sentence(asked)}\n${formula}，等於幾${unit}？`,
      parts: asked,
    };
    const result = countPart(answer, item);
    const said: Line = {
      id: `${question.id}-answer`,
      text: `${sentence([...left, EQUALS, result])}!\n${formula}，等於 ${answer} ${unit}！`,
      parts: [EQUALS, result],
    };
    const choices = numbers.map((n) => {
      const thing = choiceThing(n, item, drawn);
      return n === answer ? { ...thing, question, answer: said } : thing;
    });
    return {
      target: choices.find((thing) => thing.picture === `math-${answer}`)!,
      choices,
      story: { ...story, item },
    };
  });
}

/** 要錄的英文語音，給 lines-en.json 對照用 */
export const mathLines = (): LinePart[] => [
  SIGN.add,
  SIGN.take,
  EQUALS,
  ...MATH_ITEMS.flatMap((item) => [
    askPart(item),
    ...Array.from({ length: HIGHEST }, (_, i) => countPart(i + 1, item)),
  ]),
];
