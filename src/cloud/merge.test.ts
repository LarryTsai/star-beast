import { describe, expect, it } from "vitest";
import type { StarTransaction } from "../shared/types/game";
import { newGameData, type GameData } from "../storage/backup";
import { mergeGames } from "./merge";
import { planSync, type LocalSave } from "./syncPlan";

const now = new Date("2026-12-14T10:00:00Z");
const fresh = newGameData(now);

const star = (id: string, requestedAmount: number, more: Partial<StarTransaction> = {}): StarTransaction => ({
  id,
  requestedAmount,
  amount: requestedAmount,
  type: requestedAmount > 0 ? "ADD" : "SUBTRACT",
  actor: "PARENT",
  createdAt: now.toISOString(),
  ...more,
});

function game(transactions: StarTransaction[], more: Partial<GameData> = {}): GameData {
  const stars = transactions.reduce((sum, t) => sum + t.amount, 0);
  return { ...fresh, profile: { ...fresh.profile, stars }, transactions, ...more };
}
const ids = (data: GameData) => data.transactions.map((t) => t.id);

describe("合併兩台裝置", () => {
  it("兩台各自加的星星都保留，重複合併結果不變", () => {
    const base = game([star("a", 3)]);
    const phone = game([star("a", 3), star("b", 1)]);
    const tablet = game([star("a", 3), star("c", 2)]);
    const merged = mergeGames(base, phone, tablet, now);
    expect(ids(merged)).toEqual(["a", "c", "b"]);
    expect(merged.profile.stars).toBe(6);
    expect(mergeGames(merged, phone, merged, now).profile.stars).toBe(6);
  });

  it("兩台都扣星星時只扣到 0", () => {
    const base = game([star("a", 2)]);
    const merged = mergeGames(
      base,
      game([star("a", 2), star("b", -2)]),
      game([star("a", 2), star("c", -2)]),
      now,
    );
    expect(merged.profile.stars).toBe(0);
    expect(merged.transactions.map((t) => t.amount)).toEqual([2, -2, 0]);
  });

  it("兩台復原同一筆只算一次", () => {
    const undo = (id: string) => star(id, -3, { type: "UNDO", reversesTransactionId: "a" });
    const merged = mergeGames(
      game([star("a", 3)]),
      game([star("a", 3), undo("b")]),
      game([star("a", 3), undo("c")]),
      now,
    );
    expect(ids(merged)).toEqual(["a", "c"]);
    expect(merged.profile.stars).toBe(0);
  });

  it("加起來才達標時，補上待進化", () => {
    const settings = { ...fresh.settings, evolutionThresholds: { 1: 5 } };
    const merged = mergeGames(
      game([], { settings }),
      game([star("a", 3)], { settings }),
      game([star("b", 3)], { settings }),
      now,
    );
    expect(merged.evolutions).toEqual([{ stage: 1, reachedAt: now.toISOString() }]);
  });

  it("選了不同進化時以雲端為準，兩種型態都留在圖鑑；重新選擇會傳過去", () => {
    const reached = { stage: 1, reachedAt: now.toISOString() };
    const chose = (creatureId: string): Partial<GameData> => ({
      evolutions: [{ ...reached, chosenCreatureId: creatureId, chosenAt: now.toISOString() }],
      unlocked: [...fresh.unlocked, { creatureId, unlockedAt: now.toISOString() }],
      profile: { ...fresh.profile, currentCreatureId: creatureId, evolutionStage: 1 },
    });
    const base = game([], { evolutions: [reached] });
    const merged = mergeGames(base, { ...base, ...chose("lightning-1") }, { ...base, ...chose("starlight-1") }, now);
    expect(merged.profile).toMatchObject({ currentCreatureId: "starlight-1", evolutionStage: 1 });
    expect(merged.unlocked).toHaveLength(3);

    const again = mergeGames(merged, { ...merged, evolutions: [reached] }, merged, now);
    expect(again.profile).toMatchObject({ currentCreatureId: "starter", evolutionStage: 0 });
  });

  it("設定、禮物、玩具位置各自保留有改的那一邊，刪除也會傳過去", () => {
    const ball = { toyId: "ball", x: 10, y: 90, openedAt: now.toISOString() };
    const base = game([], { room: [ball] });
    const [first, second, ...rest] = fresh.settings.gifts;
    const local = game([], {
      room: [{ ...ball, x: 50 }],
      settings: { ...fresh.settings, roomTheme: "space", gifts: [second!, ...rest] },
    });
    const cloud = game([], {
      room: [ball, { ...ball, toyId: "balloon" }],
      settings: {
        ...fresh.settings,
        soundVolume: 0.2,
        gifts: [first!, { ...second!, name: "腳踏車" }, ...rest],
      },
    });
    const merged = mergeGames(base, local, cloud, now);
    expect(merged.room).toEqual([{ ...ball, x: 50 }, { ...ball, toyId: "balloon" }]);
    expect(merged.settings).toMatchObject({ roomTheme: "space", soundVolume: 0.2 });
    const card = (picture: string) => ({ picture, openedAt: now.toISOString() });
    const both = mergeGames(base, game([], { stickers: [card("cat")] }), game([], { stickers: [card("dog")] }), now);
    expect(both.stickers.map((s) => s.picture)).toEqual(["dog", "cat"]);
    expect(merged.settings.gifts.map((g) => g.name)).toEqual(["腳踏車", "大禮物", "超級大禮物"]);
  });
});

it("聽數字範圍整組合併，不會一邊的最小配上另一邊的最大", () => {
  const range = (from: number, to: number) => game([], { settings: { ...fresh.settings, numberRange: { from, to } } });
  expect(mergeGames(fresh, range(1, 10), range(1, 50), now).settings.numberRange).toEqual({ from: 1, to: 50 });
  expect(mergeGames(fresh, range(30, 40), fresh, now).settings.numberRange).toEqual({ from: 30, to: 40 });
  // 兩台都改過：整組用比較新的那邊
  expect(mergeGames(fresh, range(60, 70), range(1, 20), now, true).settings.numberRange).toEqual({ from: 60, to: 70 });
  expect(mergeGames(fresh, range(60, 70), range(1, 20), now, false).settings.numberRange).toEqual({ from: 1, to: 20 });
});

it("同一項設定兩台都改過時，用比較新的修改", () => {
  const volume = (soundVolume: number) => game([], { settings: { ...fresh.settings, soundVolume } });
  const merge = (localNewer: boolean) =>
    mergeGames(fresh, volume(0.1), volume(0.5), now, localNewer).settings.soundVolume;
  expect(merge(false)).toBe(0.5);
  expect(merge(true)).toBe(0.1);
});

describe("決定怎麼同步", () => {
  const played = game([star("a", 3)]);
  const other = game([star("z", 2)]);
  const local = (more: Partial<LocalSave["state"]> = {}, data = played): LocalSave => ({
    state: { saveId: "mine", ...more },
    data,
  });
  const at = now.toISOString();
  const last = (saveId: string, uid = "parent") => ({
    uid,
    saveId,
    revision: 4,
    modifiedAt: at,
    data: played,
    at,
  });
  const plan = (mine: LocalSave, saveId?: string, choice?: "local" | "cloud") =>
    planSync(mine, saveId ? { saveId, revision: 5, modifiedAt: at, data: other } : undefined, "parent", now, choice);

  it("雲端沒有資料就上傳；曾經同步過代表被刪除，不再上傳", () => {
    expect(plan(local())).toMatchObject({ kind: "save", upload: true, save: { saveId: "mine" } });
    expect(plan(local({ last: last("mine") }))).toEqual({ kind: "removed" });
  });

  it("新裝置直接下載，兩邊都玩過就問家長", () => {
    expect(plan(local({}, fresh), "theirs")).toMatchObject({ upload: false, save: { saveId: "theirs" } });
    expect(plan(local(), "theirs")).toEqual({ kind: "ask", cloud: other });
    expect(plan(local(), "theirs", "local")).toMatchObject({ upload: true, save: { saveId: "mine" } });
    expect(plan(local(), "theirs", "cloud")).toMatchObject({ upload: false, save: { saveId: "theirs" } });
  });

  it("這台重設過就蓋過雲端，另一台重設過就跟著換", () => {
    expect(plan(local({ last: last("theirs") }), "theirs")).toMatchObject({ upload: true, save: { saveId: "mine" } });
    expect(plan(local({ last: last("mine") }), "theirs")).toMatchObject({ upload: false, save: { saveId: "theirs" } });
  });

  it("換了帳號不會套用前一個帳號的同步紀錄", () => {
    expect(plan(local({ last: last("mine", "someone-else") }), "theirs")).toMatchObject({ kind: "ask" });
  });

  it("同一份進度會合併，沒有變化就不上傳", () => {
    const more = game([...played.transactions, star("b", 1)]);
    const merged = plan(local({ last: last("mine") }, more), "mine");
    expect(merged).toMatchObject({ upload: true, save: { revision: 6, data: { profile: { stars: 3 }, transactions: [{ id: "z" }, { id: "b" }] } } });
    const nothing = planSync(local({ last: last("mine") }), last("mine"), "parent", now);
    expect(nothing).toMatchObject({ kind: "save", upload: false });
  });
});
