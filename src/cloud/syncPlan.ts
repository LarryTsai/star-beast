import type { GameData } from "../storage/backup";
import { newGameData } from "../storage/backup";
import { mergeGames, same } from "./merge";

/** 存在這台裝置上的同步狀態 */
export interface SyncState {
  /** 一份進度的編號；重設或匯入後會換新，用來分辨「繼續玩」和「整份換掉」 */
  saveId: string;
  /** 綁定中的帳號；解除綁定後為 undefined */
  linkedUid?: string;
  /** 這台最後一次修改遊戲資料的時間 */
  modifiedAt?: string;
  /** 有變更還沒存到雲端；同步成功後才清除，關掉遊戲也會保留 */
  pending?: boolean;
  /** 上次成功同步的結果 */
  last?: CloudSave & { uid: string; at: string };
}

export interface LocalSave {
  state: SyncState;
  data: GameData;
}

export interface CloudSave {
  saveId: string;
  /** 每次寫入加 1，不受各裝置時鐘影響 */
  revision: number;
  /** 內容最後被修改的時間 */
  modifiedAt: string;
  data: GameData;
}

/** 兩邊是不同的進度時，由家長選要留哪一份 */
export type Choice = "local" | "cloud";

export type SyncPlan =
  | { kind: "save"; save: CloudSave; upload: boolean }
  | { kind: "ask"; cloud: GameData }
  /** 雲端資料在別台裝置被刪除，不要自動傳回去 */
  | { kind: "removed" };

export function planSync(
  local: LocalSave,
  cloud: CloudSave | undefined,
  uid: string,
  now: Date,
  choice?: Choice,
): SyncPlan {
  const modifiedAt = local.state.modifiedAt ?? now.toISOString();
  const revision = (cloud?.revision ?? 0) + 1;
  const mine: CloudSave = { saveId: local.state.saveId, revision, modifiedAt, data: local.data };
  const last = local.state.last?.uid === uid ? local.state.last : undefined;
  const upload: SyncPlan = { kind: "save", save: mine, upload: true };

  if (!cloud) return last ? { kind: "removed" } : upload;
  const download: SyncPlan = { kind: "save", save: cloud, upload: false };

  if (last && cloud.saveId === mine.saveId && last.saveId === mine.saveId) {
    const localNewer = modifiedAt > cloud.modifiedAt;
    const data = mergeGames(last.data, mine.data, cloud.data, now, localNewer);
    // 內容沒有變化就不寫入雲端
    if (same(data, cloud.data)) return download;
    const save = { ...mine, modifiedAt: localNewer ? modifiedAt : cloud.modifiedAt, data };
    return { kind: "save", save, upload: true };
  }
  if (last?.saveId === cloud.saveId) return upload;
  if (last?.saveId === mine.saveId || isUntouched(local.data)) return download;
  if (choice) return choice === "local" ? upload : download;
  return { kind: "ask", cloud: cloud.data };
}

/** 剛安裝、還沒玩過的裝置，直接拿雲端的進度 */
function isUntouched(data: GameData): boolean {
  const fresh = newGameData(new Date());
  return (
    data.transactions.length === 0 &&
    data.evolutions.length === 0 &&
    same(data.settings, fresh.settings)
  );
}
