import type { GameData } from "../storage/backup";
import type { GameRepository } from "../storage/repositories/gameRepository";
import type { Account, CloudClient } from "./cloudClient";
import { planSync, type Choice, type CloudSave, type LocalSave } from "./syncPlan";

export interface CloudState {
  phase:
    | "off" // 沒有設定雲端，或還沒綁定
    | "syncing"
    | "synced"
    | "offline"
    | "failed"
    | "ask"
    | "expired" // 需要重新登入
    | "removed"
    | "outdated";
  account?: Account;
  /** 登入元件已載入；按下按鈕要能立刻開視窗，否則會被瀏覽器擋下 */
  ready: boolean;
  syncedAt?: string;
  /** 有變更還沒存到雲端 */
  pending: boolean;
  /** phase 為 ask 時，雲端那份的內容 */
  cloudGame?: GameData;
}

export type SignInResult = "ok" | "cancelled" | "blocked" | "failed";

export interface CloudSync {
  /** 沒有設定 Firebase 時為 false，畫面不顯示登入 */
  available: boolean;
  state(): CloudState;
  subscribe(listener: () => void): () => void;
  /** 遊戲內容被另一台的進度更新時通知 */
  onGameChanged(listener: () => void): () => void;
  /** 啟動時呼叫一次，之後由資料異動與網路恢復觸發；未綁定時不載入任何登入元件 */
  start(): Promise<void>;
  prepare(): Promise<void>;
  signIn(): Promise<SignInResult>;
  sync(choice?: Choice): Promise<void>;
  unlink(): Promise<void>;
  /** 回傳是否已刪除 */
  deleteCloud(): Promise<boolean>;
}

export interface SyncOptions {
  isOnline?(): boolean;
  /** 網路恢復時通知 */
  onOnline?(listener: () => void): void;
  settleMs?: number;
}

/** 異動後等這麼久才同步，期間再有異動就重新計時，合併成一次 */
const SETTLE_MS = 4000;

export function createCloudSync(
  repository: GameRepository,
  connect: (() => Promise<CloudClient>) | undefined,
  {
    isOnline = () => navigator.onLine,
    onOnline = (listener) => globalThis.addEventListener?.("online", listener),
    settleMs = SETTLE_MS,
  }: SyncOptions = {},
): CloudSync {
  let state: CloudState = { phase: "off", ready: false, pending: false };
  let client: CloudClient | undefined;
  let connecting: Promise<CloudClient> | undefined;
  let running: Promise<void> | undefined;
  let again = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const gameListeners = new Set<() => void>();

  function set(patch: Partial<CloudState>) {
    state = { ...state, ...patch };
    listeners.forEach((tell) => tell());
  }

  async function load(): Promise<CloudClient> {
    if (!connect) throw new Error("沒有雲端設定");
    connecting ??= connect();
    try {
      client = await connecting;
      if (!state.ready) set({ ready: true });
      return client;
    } catch (error) {
      connecting = undefined;
      throw error;
    }
  }

  async function syncOnce(choice?: Choice) {
    const { linkedUid, last, pending = false } = (await repository.readForSync()).state;
    if (!linkedUid) return;
    set({ pending });
    if (!isOnline()) return set({ phase: "offline", syncedAt: last?.at });
    set({ phase: "syncing" });
    const cloud = await load();
    const account = cloud.account();
    if (account?.uid !== linkedUid) return set({ phase: "expired", account: undefined });
    set({ account });

    const used = await repository.readForSync();
    const plan = await cloud.update(linkedUid, knownTo(used, linkedUid), (save) =>
      planSync(used, save, linkedUid, new Date(), choice),
    );
    if (plan.kind === "ask") return set({ phase: "ask", cloudGame: plan.cloud });
    if (plan.kind === "removed") {
      await repository.forgetSync();
      await cloud.signOut();
      return set({ phase: "removed", account: undefined, cloudGame: undefined });
    }
    const changed = await repository.finishSync(used, plan.save, linkedUid);
    if (changed) gameListeners.forEach((tell) => tell());
    const after = (await repository.readForSync()).state;
    // 同步途中解除綁定，畫面維持解除後的樣子
    if (after.linkedUid !== linkedUid) return;
    set({
      phase: "synced",
      account,
      syncedAt: after.last?.at,
      pending: after.pending ?? false,
      cloudGame: undefined,
    });
  }

  /** 同一時間只跑一次；進行中又有變更，就在結束後補一次 */
  function sync(choice?: Choice): Promise<void> {
    clearTimeout(timer);
    if (running && !choice) {
      again = true;
      return running;
    }
    const before = running ?? Promise.resolve();
    const run: Promise<void> = before
      .then(() => syncOnce(choice))
      .catch((error: unknown) => {
        console.error(error);
        const outdated = error instanceof Error && error.name === "OutdatedError";
        set({ phase: outdated ? "outdated" : isOnline() ? "failed" : "offline" });
      })
      .then(() => {
        if (running !== run) return;
        running = undefined;
        if (!again) return;
        again = false;
        return sync();
      });
    running = run;
    return run;
  }

  return {
    available: connect !== undefined,
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    onGameChanged(listener) {
      gameListeners.add(listener);
      return () => gameListeners.delete(listener);
    },
    start() {
      if (!connect) return Promise.resolve();
      repository.onChange(() => {
        set({ pending: true });
        clearTimeout(timer);
        timer = setTimeout(() => void sync(), settleMs);
      });
      onOnline(() => {
        if (state.pending || state.phase === "offline" || state.phase === "failed") void sync();
      });
      return sync();
    },
    async prepare() {
      await load().catch((error: unknown) => console.error(error));
    },
    async signIn() {
      if (!client) return "failed";
      try {
        const account = await client.signIn();
        await repository.linkAccount(account.uid);
        set({ account });
      } catch (error) {
        const code = (error as { code?: string }).code ?? "";
        if (/popup-closed|cancelled-popup|user-cancelled|SIGN_IN_CANCELLED/.test(code)) return "cancelled";
        if (code.includes("popup-blocked")) return "blocked";
        console.error(error);
        return "failed";
      }
      await sync();
      return "ok";
    },
    sync,
    async unlink() {
      await repository.linkAccount();
      set({ phase: "off", account: undefined, cloudGame: undefined });
      await client?.signOut();
    },
    async deleteCloud() {
      if (!client) return false;
      try {
        // 先停止同步，避免刪除途中又傳上去
        await repository.linkAccount();
        await running;
        await client.deleteAccount();
        await repository.forgetSync();
        set({ phase: "off", account: undefined, syncedAt: undefined, cloudGame: undefined });
        return true;
      } catch (error) {
        console.error(error);
        const account = client.account();
        if (account) await repository.linkAccount(account.uid);
        return false;
      }
    },
  };
}

function knownTo({ state: { last } }: LocalSave, uid: string): CloudSave | undefined {
  return last?.uid === uid ? last : undefined;
}
