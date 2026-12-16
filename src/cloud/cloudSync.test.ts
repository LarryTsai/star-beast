import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { newGameData } from "../storage/backup";
import { openStarBeastDb } from "../storage/database";
import { createGameRepository } from "../storage/repositories/gameRepository";
import type { CloudClient } from "./cloudClient";
import { createCloudSync } from "./cloudSync";
import type { CloudSave } from "./syncPlan";

/** 所有裝置共用的假雲端 */
let saves: Map<string, CloudSave>;
let online: boolean;
let broken: boolean;
let calls: number;
let writes: number;
beforeEach(() => {
  saves = new Map();
  online = true;
  broken = false;
  calls = writes = 0;
});

const SETTLE_MS = 60;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function device(uid = "parent") {
  const repo = createGameRepository(await openStarBeastDb(crypto.randomUUID()));
  let signedIn = false;
  let duringUpdate: (() => Promise<unknown>) | undefined;
  const account = { uid, name: "家長", email: "parent@example.com" };
  const client: CloudClient = {
    account: () => (signedIn ? account : undefined),
    signIn: async () => ((signedIn = true), account),
    signOut: async () => void (signedIn = false),
    async update(id, _known, decide) {
      calls++;
      if (broken) throw new Error("測試用的連線失敗");
      const plan = decide(structuredClone(saves.get(id)));
      if (plan.kind === "save" && plan.upload) {
        writes++;
        saves.set(id, structuredClone(plan.save));
      }
      await duringUpdate?.();
      duringUpdate = undefined;
      return plan;
    },
    deleteAccount: async () => void (saves.delete(uid), (signedIn = false)),
  };
  const sync = createCloudSync(repo, async () => client, {
    isOnline: () => online,
    settleMs: SETTLE_MS,
  });
  await sync.prepare();
  return {
    repo,
    sync,
    add: (amount: number) => repo.changeStars({ amount, actor: "PARENT" }),
    pending: async () => (await repo.readForSync()).state.pending,
    stars: async () => (await repo.load()).stars,
    duringNextUpdate: (work: () => Promise<unknown>) => (duringUpdate = work),
  };
}

it("新裝置登入後拿到原本的進度，之後兩台互相更新", async () => {
  const phone = await device();
  await phone.add(3);
  expect(await phone.sync.signIn()).toBe("ok");
  const tablet = await device();
  await tablet.sync.signIn();
  expect(await tablet.stars()).toBe(3);

  online = false;
  await phone.add(2);
  await tablet.add(1);
  await phone.sync.sync();
  expect(phone.sync.state().phase).toBe("offline");
  online = true;
  await phone.sync.sync();
  await tablet.sync.sync();
  await phone.sync.sync();
  expect([await phone.stars(), await tablet.stars()]).toEqual([6, 6]);
  expect((await phone.repo.load()).transactions).toEqual((await tablet.repo.load()).transactions);
});

it("同步途中又加星星，不會被蓋掉", async () => {
  const phone = await device();
  await phone.add(3);
  phone.duringNextUpdate(() => phone.add(1));
  await phone.sync.signIn();
  expect(await phone.stars()).toBe(4);
  await phone.sync.sync();
  expect(saves.get("parent")?.data.profile.stars).toBe(4);
});

it.each([
  ["cloud", 3],
  ["local", 2],
] as const)("兩台都玩過時問家長；選 %s 後不會混到另一份", async (choice, stars) => {
  const phone = await device();
  await phone.add(3);
  await phone.sync.signIn();
  const tablet = await device();
  await tablet.add(2);
  await tablet.sync.signIn();
  expect(tablet.sync.state()).toMatchObject({ phase: "ask", cloudGame: { profile: { stars: 3 } } });
  expect(await tablet.stars()).toBe(2);
  await tablet.sync.sync(choice);
  await phone.sync.sync();
  expect([await phone.stars(), await tablet.stars()]).toEqual([stars, stars]);
  expect((await tablet.repo.load()).transactions).toHaveLength(1);
});

it("一台重設後，另一台也跟著重新開始", async () => {
  const phone = await device();
  await phone.add(3);
  await phone.sync.signIn();
  const tablet = await device();
  await tablet.sync.signIn();
  await phone.repo.replaceAll(newGameData(new Date()));
  await phone.sync.sync();
  await tablet.sync.sync();
  expect(await tablet.stars()).toBe(0);
});

it("解除綁定後不再同步，這台的進度還在；重新綁定會接回去", async () => {
  const phone = await device();
  await phone.add(3);
  await phone.sync.signIn();
  await phone.sync.unlink();
  await phone.add(1);
  await phone.sync.sync();
  expect(saves.get("parent")?.data.profile.stars).toBe(3);
  expect(phone.sync.state().phase).toBe("off");
  await phone.sync.signIn();
  expect(saves.get("parent")?.data.profile.stars).toBe(4);
});

it("刪除雲端資料後，另一台不會傳回去，兩台的進度都還在", async () => {
  const phone = await device();
  await phone.add(3);
  await phone.sync.signIn();
  const tablet = await device();
  await tablet.sync.signIn();
  expect(await phone.sync.deleteCloud()).toBe(true);
  await tablet.sync.sync();
  expect(tablet.sync.state().phase).toBe("removed");
  expect(saves.size).toBe(0);
  expect([await phone.stars(), await tablet.stars()]).toEqual([3, 3]);
});

it("換成別的帳號，不會拿到前一個帳號的資料", async () => {
  const phone = await device("first");
  await phone.add(3);
  await phone.sync.signIn();
  const other = await device("second");
  await other.sync.signIn();
  expect(await other.stars()).toBe(0);
});

it("連續多次異動合併成一次寫入；沒有異動時完全不連線", async () => {
  const phone = await device();
  await phone.sync.signIn();
  await phone.sync.start();
  calls = writes = 0;
  for (let i = 0; i < 5; i++) await phone.add(1);
  expect(writes).toBe(0);
  await wait(SETTLE_MS * 4);
  expect([calls, writes]).toEqual([1, 1]);
  expect(saves.get("parent")?.data.profile.stars).toBe(5);
  await wait(SETTLE_MS * 4);
  expect(calls).toBe(1);
});

it("啟動時雲端沒有新資料，只讀取不寫入", async () => {
  const phone = await device();
  await phone.add(3);
  await phone.sync.signIn();
  writes = 0;
  await phone.sync.start();
  expect(writes).toBe(0);
});

it("同步失敗時保留待同步與本機資料，成功後才清除", async () => {
  const phone = await device();
  await phone.sync.signIn();
  expect(await phone.pending()).toBe(false);
  broken = true;
  await phone.add(2);
  await phone.sync.sync();
  expect(phone.sync.state()).toMatchObject({ phase: "failed", pending: true });
  expect([await phone.pending(), await phone.stars()]).toEqual([true, 2]);
  broken = false;
  await phone.sync.sync();
  expect(phone.sync.state()).toMatchObject({ phase: "synced", pending: false });
  expect(await phone.pending()).toBe(false);
});

it("離線時較早改的設定，不會蓋掉另一台較晚改的；每次寫入版本號加 1", async () => {
  const phone = await device();
  await phone.sync.signIn();
  const tablet = await device();
  await tablet.sync.signIn();
  const before = saves.get("parent")!.revision;
  await tablet.repo.updateSettings({ soundVolume: 0.1 });
  await wait(5);
  await phone.repo.updateSettings({ soundVolume: 0.6 });
  await phone.sync.sync();
  expect(saves.get("parent")!.revision).toBe(before + 1);
  await tablet.sync.sync();
  expect((await tablet.repo.load()).settings.soundVolume).toBe(0.6);
});

it("離線時的異動，在網路恢復後自動補傳", async () => {
  const browser = new EventTarget();
  vi.stubGlobal("addEventListener", browser.addEventListener.bind(browser));
  const phone = await device();
  await phone.sync.signIn();
  await phone.sync.start();
  vi.unstubAllGlobals();
  online = false;
  await phone.add(2);
  await wait(SETTLE_MS * 3);
  expect(phone.sync.state()).toMatchObject({ phase: "offline", pending: true });
  online = true;
  browser.dispatchEvent(new Event("online"));
  await wait(SETTLE_MS);
  expect(phone.sync.state()).toMatchObject({ phase: "synced", pending: false });
  expect(saves.get("parent")?.data.profile.stars).toBe(2);
});
