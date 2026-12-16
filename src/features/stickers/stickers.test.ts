import { describe, expect, it } from "vitest";
import type { Sticker } from "../../shared/types/game";
import { topicThings } from "../vocabulary/topics";
import { makePacks, STICKER_PAGES, STICKER_TOTAL, stickerProgress, stickersEarned } from "./stickers";

const everything = STICKER_PAGES.flatMap((page) => page.things);
const own = (pictures: string[]): Sticker[] =>
  pictures.map((picture) => ({ picture, openedAt: "2026-12-16T00:00:00.000Z" }));

describe("貼紙簿", () => {
  it("每張貼紙只在一頁，每頁都有貼紙，畫得出來的單字都收進來", () => {
    expect(new Set(everything.map((t) => t.picture)).size).toBe(everything.length);
    expect(STICKER_PAGES.every((page) => page.things.length > 0)).toBe(true);
    const drawable = topicThings().filter((t) => t.emoji ?? t.color ?? t.shape ?? t.count ?? t.text);
    expect(STICKER_TOTAL).toBe(drawable.length);
  });

  it.each([
    [0, 0, undefined],
    [119, 0, undefined],
    [120, 0, 5],
    [124, 0, 1],
    [125, 1, 5],
    [137, 3, 3],
    [1_000_000, STICKER_TOTAL, undefined],
  ])("累計 %i 顆時有 %i 包", (collected, waiting, remaining) => {
    expect(stickersEarned(collected)).toBe(waiting);
    expect(stickerProgress(collected, [])).toEqual({ waiting, ...(remaining ? { remaining } : {}) });
  });

  it("拆過的不再算，復原星星後也不會變成負數", () => {
    expect(stickerProgress(130, own(["cat"])).waiting).toBe(1);
    expect(stickerProgress(120, own(["cat"])).waiting).toBe(0);
  });

  it("三包來自不同頁，而且都是還沒有的", () => {
    const owned = own(everything.filter((_, i) => i % 2 === 0).map((t) => t.picture));
    const packs = makePacks(owned);
    expect(new Set(packs.map((p) => p.page.topic.id)).size).toBe(3);
    expect(packs.some((p) => owned.some((s) => s.picture === p.thing.picture))).toBe(false);
  });

  it("只剩一張時只給一包，全部有了就沒有", () => {
    const pictures = everything.map((t) => t.picture);
    expect(makePacks(own(pictures.slice(1))).map((p) => p.thing.picture)).toEqual([pictures[0]]);
    expect(makePacks(own(pictures))).toEqual([]);
  });
});
