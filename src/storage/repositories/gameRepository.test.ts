import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { BackupError, newGameData, parseBackup, toBackup } from "../backup";
import { openStarBeastDb } from "../database";
import type { GameDb } from "../gameDb";
import { openNodeSqlite } from "../nodeSqlite.testing";
import { createGameRepository, type GameRepository } from "./gameRepository";

/** 瀏覽器預覽和 App 的存檔方式不同，但行為必須完全一樣 */
describe.each([
  ["IndexedDB", openStarBeastDb],
  ["SQLite", openNodeSqlite],
])("用 %s 存檔", (_kind, open) => {
let db: GameDb;
let repo: GameRepository;
let name: string;

beforeEach(async () => {
  name = crypto.randomUUID();
  db = await open(name);
  repo = createGameRepository(db);
});

it("重新開啟後資料仍在", async () => {
  await repo.changeStars({ amount: 3, actor: "PARENT", reason: " 自己收玩具 " });
  const reopened = createGameRepository(await open(name));
  const snapshot = await reopened.load();
  expect(snapshot.stars).toBe(3);
  expect(snapshot.transactions[0]?.reason).toBe("自己收玩具");
});

it("同時送出多筆也不會超過每日上限或算錯", async () => {
  const outcomes = await Promise.all(
    Array.from({ length: 15 }, () => repo.changeStars({ amount: 1, actor: "CHILD" })),
  );
  expect(outcomes.filter((o) => o.ok)).toHaveLength(10);
  expect((await repo.load()).stars).toBe(10);
});

it("時間被往回調時，仍復原最後寫入的那一筆", async () => {
  const times = [new Date(2026, 5, 2), new Date(2026, 5, 1), new Date(2026, 5, 1)];
  let i = 0;
  repo = createGameRepository(db, () => ({ id: crypto.randomUUID(), now: times[i++]! }));
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  await repo.changeStars({ amount: 1, actor: "PARENT" });
  await repo.undoLatest();
  expect((await repo.load()).stars).toBe(3);
});

it("達標時寫入待進化紀錄，調整門檻不影響已達標的階段", async () => {
  await repo.updateSettings({ evolutionThresholds: { 1: 3 } });
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  await repo.updateSettings({ evolutionThresholds: { 1: 50 } });
  const { evolutions } = await repo.load();
  expect(evolutions).toHaveLength(1);
  expect(evolutions[0]).toMatchObject({ stage: 1 });
  expect(evolutions[0]?.chosenAt).toBeUndefined();
});

describe("進化選擇", () => {
  beforeEach(async () => {
    await repo.updateSettings({ evolutionThresholds: { 1: 3 } });
  });
  const unlocked = async () =>
    (await repo.load()).unlocked.find((u) => u.creatureId === "lightning-1");
  const reach = () => repo.changeStars({ amount: 3, actor: "PARENT" });

  it("達標前或選錯階段的型態都不會進化", async () => {
    expect(await repo.chooseEvolution("lightning-1")).toBe(false);
    await reach();
    expect(await repo.chooseEvolution("starter")).toBe(false);
    expect((await repo.load()).profile.evolutionStage).toBe(0);
  });

  it("同時選兩個時只有第一個生效，重新開啟後仍在", async () => {
    await reach();
    const results = await Promise.all([
      repo.chooseEvolution("lightning-1"),
      repo.chooseEvolution("starlight-1"),
    ]);
    expect(results).toEqual([true, false]);
      db = await open(name);
    const { profile, evolutions } = await createGameRepository(db).load();
    expect(profile).toMatchObject({ currentCreatureId: "lightning-1", evolutionStage: 1, stars: 3 });
    expect(evolutions[0]?.chosenAt).toBeDefined();
  });

  it("扣點與復原不會退化", async () => {
    await reach();
    await repo.chooseEvolution("lightning-1");
    await repo.undoLatest();
    expect((await repo.load()).profile).toMatchObject({ currentCreatureId: "lightning-1", stars: 0 });
  });

  it("重設後可重選，已解鎖型態與首次解鎖時間都保留", async () => {
    await reach();
    await repo.chooseEvolution("lightning-1");
    const first = await unlocked();
    expect(await repo.resetEvolution()).toBe(true);
    expect((await repo.load()).profile).toMatchObject({ currentCreatureId: "starter", evolutionStage: 0 });
    await repo.chooseEvolution("starlight-1");
    await repo.resetEvolution();
    await repo.chooseEvolution("lightning-1");
    expect((await repo.load()).unlocked.map((u) => u.creatureId)).toEqual(["lightning-1", "starlight-1", "starter"]);
    expect(await unlocked()).toEqual(first);
  });

  it("還沒進化時沒有可重設的分支", async () => {
    await reach();
    expect(await repo.resetEvolution()).toBe(false);
  });
});

it("門檻調低到現有星星數以下時，立即達標且只記一次", async () => {
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  await repo.updateSettings({ evolutionThresholds: { 1: 2 } });
  await repo.updateSettings({ evolutionThresholds: { 1: 1 } });
  expect((await repo.load()).evolutions).toHaveLength(1);
});

it("玩具星星夠了才能打開，只能打開一次，移動後位置會保存", async () => {
  expect(await repo.openToy("ball")).toBe(false);
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  expect(await repo.openToy("ball")).toBe(true);
  expect(await repo.openToy("ball")).toBe(false);
  await repo.moveToy("ball", 40, 500);
  expect((await repo.load()).room).toMatchObject([{ toyId: "ball", x: 40, y: 100 }]);
});

it("玩具拿完後每五顆星星可以拆一張貼紙，不能重複", async () => {
  expect(await repo.openSticker("cat")).toBe(false);
  for (let i = 0; i < 42; i++) await repo.changeStars({ amount: 3, actor: "PARENT" });
  expect(await repo.openSticker("沒有這張")).toBe(false);
  expect(await repo.openSticker("cat")).toBe(true);
  expect(await repo.openSticker("cat")).toBe(false);
  expect(await repo.openSticker("dog")).toBe(false);
  for (let i = 0; i < 2; i++) await repo.changeStars({ amount: 3, actor: "PARENT" });
  expect(await repo.openSticker("dog")).toBe(true);

  const before = await createGameRepository(await open(name)).load();
  expect(before.stickers.map((s) => s.picture)).toEqual(["cat", "dog"]);
  await repo.replaceAll(newGameData(new Date()));
  expect((await repo.load()).stickers).toEqual([]);
  await repo.replaceAll(parseBackup(toBackup(before, new Date())));
  expect(await repo.load()).toEqual(before);
});

it("公主一天來一位，來了才能換她帶來的洋裝", async () => {
  let now = new Date(2026, 11, 16, 9);
  repo = createGameRepository(db, () => ({ id: crypto.randomUUID(), now }));
  expect(await repo.dressPrincess("snow-white", "apple")).toBe(false);
  expect(await repo.welcomePrincess("cinderella")).toBe(false);
  expect(await repo.welcomePrincess("snow-white")).toBe(true);
  for (let i = 0; i < 9; i++) await repo.changeStars({ amount: 3, actor: "PARENT" });
  expect(await repo.welcomePrincess("cinderella")).toBe(false);
  now = new Date(2026, 11, 17, 9);
  expect(await repo.dressPrincess("snow-white", "gold")).toBe(false);
  expect(await repo.welcomePrincess("cinderella")).toBe(true);
  expect(await repo.dressPrincess("snow-white", "gold")).toBe(true);

  // 昨天的星星不算今天的好表現；用固定日期，測試才不會隔天就失敗
  now = new Date(2026, 11, 17, 18);
  expect(await repo.finishQuest("cinderella")).toBe(false);
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  expect(await repo.finishQuest("rapunzel")).toBe(false);
  expect(await repo.finishQuest("cinderella")).toBe(true);
  expect(await repo.finishQuest("snow-white")).toBe(false);

  const before = await createGameRepository(await open(name)).load();
  expect(before.questDays).toMatchObject([{ princessId: "cinderella" }]);
  expect(before.princesses.map((p) => [p.princessId, p.dressId])).toEqual([["cinderella", "snowflake"], ["snow-white", "gold"]]);
  await repo.replaceAll(parseBackup(toBackup(before, now)));
  expect(await repo.load()).toEqual(before);
});

it("開放第二階段前就存夠星星的，打開 App 時直接可以進化", async () => {
  await repo.changeStars({ amount: 3, actor: "PARENT" });
  await repo.updateSettings({ evolutionThresholds: { 1: 3, 2: 3 } });
  await repo.chooseEvolution("lightning-1");
  expect((await repo.load()).evolutions).toHaveLength(1);
  await db.write(async (tx) => tx.clear("evolution_history"));
  await db.write(async (tx) =>
    tx.add("evolution_history", { stage: 1, reachedAt: new Date().toISOString(), chosenCreatureId: "lightning-1", chosenAt: new Date().toISOString() }),
  );
  expect(await repo.catchUpEvolution()).toBe(true);
  expect(await repo.catchUpEvolution()).toBe(false);
  expect(await repo.chooseEvolution("starlight-2")).toBe(false);
  expect(await repo.chooseEvolution("lightning-2")).toBe(true);
  expect((await repo.load()).profile).toMatchObject({ currentCreatureId: "lightning-2", evolutionStage: 2 });
});

it("好習慣做滿天數才能孵蛋，一顆蛋只孵一次，也能備份還原", async () => {
  let now = new Date(2027, 0, 1, 8);
  repo = createGameRepository(db, () => ({ id: crypto.randomUUID(), now }));
  const teeth = { amount: 1, actor: "PARENT", reason: "好習慣：早上刷牙" } as const;
  for (let d = 1; d <= 4; d++) {
    now = new Date(2027, 0, d, 8);
    await repo.changeStars(teeth);
    await repo.changeStars(teeth);
  }
  expect(await repo.hatchEgg()).toBeUndefined();
  now = new Date(2027, 0, 5, 8);
  await repo.changeStars(teeth);
  expect(await repo.hatchEgg()).toMatchObject({ id: "chick" });
  expect(await repo.hatchEgg()).toBeUndefined();

  const before = await createGameRepository(await open(name)).load();
  expect(before.pets).toMatchObject([{ egg: 1, petId: "chick" }]);
  await repo.replaceAll(parseBackup(toBackup(before, now)));
  expect(await repo.load()).toEqual(before);
});

it("加入貼紙和公主之前同步過的裝置，補上空的清單", async () => {
  const { stickers: _s, princesses: _p, questDays: _w, pets: _e, ...older } = newGameData(new Date());
  await db.write(async (tx) => {
    const state = (await tx.get("sync_state", "child-1"))!;
    const last = { uid: "u", at: "", saveId: state.saveId, revision: 1, modifiedAt: "", data: older as typeof older & { stickers: []; princesses: []; questDays: []; pets: [] } };
    await tx.put("sync_state", { ...state, last });
  });
  expect((await repo.readForSync()).state.last?.data).toMatchObject({ stickers: [], princesses: [], questDays: [], pets: [] });
});

describe("備份", () => {
  async function play() {
    await repo.updateSettings({ evolutionThresholds: { 1: 3 }, voiceVolume: 0.3, petName: "小藍" });
    await repo.changeStars({ amount: 3, actor: "PARENT", reason: "刷牙" });
    await repo.chooseEvolution("starlight-1");
    await repo.openToy("ball");
    await repo.changeStars({ amount: 1, actor: "CHILD" });
    await repo.undoLatest();
  }

  it("匯出、重設、再匯入後完整還原，且能繼續玩", async () => {
    await play();
    const before = await repo.load();
    const text = toBackup(before, new Date());
    await repo.replaceAll(newGameData(new Date()));
    expect(await repo.load()).toMatchObject({ stars: 0, transactions: [], evolutions: [] });
    await repo.replaceAll(parseBackup(text));
    expect(await repo.load()).toEqual(before);
    await repo.undoLatest();
    expect((await repo.load()).stars).toBe(0);
  });

  it("寫入失敗時保留原資料", async () => {
    await play();
    const before = await repo.load();
    const twice = { ...before, transactions: [before.transactions[0]!, before.transactions[0]!] };
    await expect(repo.replaceAll(twice)).rejects.toThrow();
    expect(await repo.load()).toEqual(before);
  });

  it.each<[string, (file: any) => void]>([
    ["其他程式的檔案", (f) => (f.app = "other")],
    ["不同版本", (f) => (f.formatVersion = 2)],
    ["星星數與紀錄不符", (f) => (f.data.profile.stars = 999)],
    ["不存在的精靈", (f) => (f.data.profile.currentCreatureId = "dragon")],
    ["階段不符", (f) => (f.data.profile.evolutionStage = 0)],
    ["日期錯誤", (f) => (f.data.transactions[0].createdAt = "昨天")],
    ["重複的交易", (f) => f.data.transactions.push(f.data.transactions[0])],
    ["音量超出範圍", (f) => (f.data.settings.soundVolume = 9)],
    ["禮物資料錯誤", (f) => (f.data.settings.gifts = [{ id: "a", name: "", stars: 5 }])],
    ["不存在的玩具", (f) => (f.data.room[0].toyId = "dragon")],
    ["名字太長", (f) => (f.data.settings.petName = "一二三四五六七八九")],
    ["聽數字範圍超過 100", (f) => (f.data.settings.numberRange = { from: 1, to: 101 })],
    ["聽數字範圍太窄", (f) => (f.data.settings.numberRange = { from: 5, to: 9 })],
    ["聽數字範圍顛倒", (f) => (f.data.settings.numberRange = { from: 20, to: 10 })],
    ["聽數字範圍不是整數", (f) => (f.data.settings.numberRange = { from: 1.5, to: 10 })],
    ["好習慣不是清單", (f) => (f.data.settings.habits = "brush")],
    ["起床比睡覺晚", (f) => (f.data.settings.dayClock = { wake: 22 * 60, sleep: 7 * 60 })],
    ["醒著不到 8 小時", (f) => (f.data.settings.dayClock = { wake: 12 * 60, sleep: 19 * 60 })],
    ["缺少欄位", (f) => delete f.data.unlocked],
  ])("拒絕%s", async (_name, damage) => {
    await play();
    const file = JSON.parse(toBackup(await repo.load(), new Date()));
    damage(file);
    expect(() => parseBackup(JSON.stringify(file))).toThrow(BackupError);
  });

  it("舊版沒有禮物設定的資料和備份都能使用", async () => {
    const { gifts, ...older } = (await repo.load()).settings;
    await db.write((tx) => tx.put("settings", older as typeof older & { gifts: typeof gifts }));
    expect((await repo.load()).settings.gifts).toEqual(gifts);
    const file = JSON.parse(toBackup(await repo.load(), new Date()));
    delete file.data.settings.gifts;
    delete file.data.settings.roomTheme;
    delete file.data.settings.petName;
    delete file.data.settings.seasonsEnabled;
    delete file.data.settings.numberRange;
    delete file.data.settings.habits;
    delete file.data.settings.dayClock;
    delete file.data.room;
    delete file.data.stickers;
    delete file.data.princesses;
    delete file.data.questDays;
    expect(parseBackup(JSON.stringify(file)).settings.gifts).toEqual(gifts);
    expect(parseBackup(JSON.stringify(file)).settings.numberRange).toEqual({ from: 1, to: 10 });
    expect(parseBackup(JSON.stringify(file)).settings.habits).toContain("night-teeth");
    expect(parseBackup(JSON.stringify(file)).settings.dayClock).toEqual({ wake: 420, sleep: 1230 });
  });

  it("備份裡不認得的好習慣卡略過，重複的只留一張", async () => {
    const file = JSON.parse(toBackup(await repo.load(), new Date()));
    file.data.settings.habits = ["bath", "dragon", "bath", "potty"];
    expect(parseBackup(JSON.stringify(file)).settings.habits).toEqual(["bath", "potty"]);
  });

  it("舊存檔沒有聽數字範圍時用 1 到 10，改過後存得住，也能備份還原", async () => {
    const { numberRange, ...older } = (await repo.load()).settings;
    expect(numberRange).toEqual({ from: 1, to: 10 });
    await db.write((tx) => tx.put("settings", older as typeof older & { numberRange: typeof numberRange }));
    expect((await repo.load()).settings.numberRange).toEqual({ from: 1, to: 10 });
    await repo.updateSettings({ numberRange: { from: 11, to: 100 } });
    const saved = await repo.load();
    expect(saved.settings.numberRange).toEqual({ from: 11, to: 100 });
    expect(parseBackup(toBackup(saved, new Date())).settings.numberRange).toEqual({ from: 11, to: 100 });
  });

  it("拒絕不是 JSON 的檔案", () => expect(() => parseBackup("hello")).toThrow(BackupError));
});

it("被拒絕的操作不留下紀錄", async () => {
  expect(await repo.changeStars({ amount: -1, actor: "PARENT" })).toMatchObject({ ok: false });
  expect((await repo.load()).transactions).toEqual([]);
});

it("寫入到一半失敗時，前面寫的也不算", async () => {
  const broken = db.write(async (tx) => {
    await tx.put("profiles", { ...(await tx.get("profiles", "child-1"))!, stars: 99 });
    throw new Error("測試用的中斷");
  });
  await expect(broken).rejects.toThrow("測試用的中斷");
  expect((await repo.load()).stars).toBe(0);
});
});

it("第 1 版資料庫升級後保留原資料，並多出房間、貼紙和公主", async () => {
  const { openDB } = await import("idb");
  const old = await openDB("old-version", 1, {
    upgrade(target) {
      target.createObjectStore("profiles", { keyPath: "childId" });
      target.createObjectStore("star_transactions", { autoIncrement: true });
      target.createObjectStore("unlocked_creatures", { keyPath: "creatureId" });
      target.createObjectStore("evolution_history", { keyPath: "stage" });
      target.createObjectStore("settings");
    },
  });
  const { room, stickers, princesses, questDays, ...data } = newGameData(new Date());
  await old.add("profiles", { ...data.profile, stars: 7 });
  await old.add("settings", data.settings, "child-1");
  old.close();
  const upgraded = createGameRepository(await openStarBeastDb("old-version"));
  expect(await upgraded.load()).toMatchObject({ stars: 7, room, stickers, princesses, questDays });
});

