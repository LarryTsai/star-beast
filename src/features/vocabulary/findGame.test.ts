import { describe, expect, it } from "vitest";
import { makeGame, QUESTIONS_PER_GAME } from "./findGame";
import { TOPICS, topicThings } from "./topics";
import { thingsOf } from "./vocabulary";
import WORDS from "./words.json";

const pools = [
  { name: "全部混在一起", things: topicThings() },
  ...TOPICS.map((topic) => ({ name: topic.name, things: topicThings(topic) })),
];
/** 手機上現在能出的題：有表情符號、由程式畫，或已經有圖 */
const showable = (things: typeof pools[number]["things"]) =>
  things.filter((t) => t.emoji ?? t.color ?? t.shape ?? t.count ?? t.text);

describe("找找看", () => {
  it.each(pools)("$name：只有表情符號或圖都到齊時，每題都是三個不同的東西", ({ things }) => {
    for (const ready of [things, showable(things)]) {
      for (let run = 0; run < 100; run++) {
        const game = makeGame(ready);
        expect(game).toHaveLength(QUESTIONS_PER_GAME);
        expect(new Set(game.map((q) => q.target.picture)).size).toBe(QUESTIONS_PER_GAME);
        for (const { target, choices } of game) {
          expect(choices).toContain(target);
          expect(new Set(choices.map((c) => c.picture)).size).toBe(3);
          const emoji = choices.flatMap((c) => c.emoji ?? []);
          expect(new Set(emoji).size).toBe(emoji.length);
          // 顏色、形狀、數字、字母不和一般的東西混在同一題
          if (target.color ?? target.shape ?? target.count ?? target.text) {
            expect(new Set(choices.map((c) => c.group)).size).toBe(1);
          }
        }
      }
    }
  });

  it("聖誕節在花園時，樹和聖誕樹不會同時出現", () => {
    const things = [...thingsOf("garden"), ...thingsOf("christmas")];
    for (let run = 0; run < 500; run++) {
      for (const { choices } of makeGame(things)) {
        const pictures = choices.map((c) => c.picture);
        expect(pictures.includes("tree") && pictures.includes("christmas-tree")).toBe(false);
      }
    }
  });

  it("沒出過的題目先出，全部出過才重複", () => {
    const letters = topicThings(TOPICS.find(({ id }) => id === "letters"));
    const played = new Set<string>();
    const seen = [1, 2, 3].flatMap(() => makeGame(letters, played).map((q) => q.target.picture));
    expect(new Set(seen).size).toBe(QUESTIONS_PER_GAME * 3);
    for (let run = 0; run < 20; run++) expect(makeGame(letters, played)).toHaveLength(QUESTIONS_PER_GAME);
  });

  it("分類裡額外加的東西都找得到，而且題目夠多", () => {
    const all = new Set(topicThings().map((t) => t.picture));
    for (const topic of TOPICS) for (const picture of topic.also ?? []) expect(all, picture).toContain(picture);
    expect(showable(topicThings()).length).toBeGreaterThan(300);
  });

  it("不同分類的圖檔名不重複", () => {
    const groups = Object.keys(WORDS) as (keyof typeof WORDS)[];
    const pictures = groups.flatMap((group) => thingsOf(group).map((t) => t.picture));
    expect(new Set(pictures).size).toBe(pictures.length);
  });
});

describe("題目的中文", () => {
  const textOf = (picture: string) => topicThings().find((t) => t.picture === picture)?.question.text;

  it("心情問「誰」，其他問「在哪裡」", () => {
    expect(textOf("hot")).toBe("Who is hot?\n誰好熱？");
    expect(textOf("hand")).toBe("Where is the hand?\n手在哪裡？");
  });

  it("長得像的新圖不會出現在同一題", () => {
    for (let run = 0; run < 100; run++) {
      for (const { choices } of makeGame(topicThings(TOPICS.find(({ id }) => id === "feelings")))) {
        const pictures = choices.map((c) => c.picture);
        expect(pictures.includes("sad") && pictures.includes("worried")).toBe(false);
        expect(pictures.includes("glad") && pictures.includes("surprised")).toBe(false);
      }
    }
  });
});
