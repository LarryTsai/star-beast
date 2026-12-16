import { expect, it } from "vitest";
import { insideRoom, nextToy, TOYS, waitingToys } from "./toys";

it("星星夠了才出現，打開後不再出現", () => {
  expect(waitingToys(2, [])).toEqual([]);
  expect(waitingToys(10, []).map((t) => t.id)).toEqual(["ball", "balloon"]);
  const opened = [{ toyId: "ball", x: 1, y: 1, openedAt: "2026-01-01" }];
  expect(waitingToys(10, opened).map((t) => t.id)).toEqual(["balloon"]);
  expect(nextToy(10)).toMatchObject({ toy: { id: "blocks" }, remaining: 10 });
  expect(nextToy(999)).toBeUndefined();
});

it("目錄由少到多、由小到大，代號不重複", () => {
  for (const [i, toy] of TOYS.entries()) {
    expect(toy.stars).toBeGreaterThan(TOYS[i - 1]?.stars ?? 0);
    expect(toy.size).toBeGreaterThanOrEqual(TOYS[i - 1]?.size ?? 0);
    expect(insideRoom(toy.x, toy.y)).toEqual({ x: toy.x, y: toy.y });
  }
  expect(new Set(TOYS.map((t) => t.id)).size).toBe(TOYS.length);
});

it("拖到房間外會被拉回來", () => expect(insideRoom(-50, 300)).toEqual({ x: 5, y: 100 }));
