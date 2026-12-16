import { initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, deleteUser, signOut, type Auth, type User } from "firebase/auth";
import {
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  runTransaction,
  type DocumentSnapshot,
} from "firebase/firestore/lite";
import type { StarTransaction } from "../shared/types/game";
import { readGameData } from "../storage/backup";
import type { CloudSave, SyncPlan } from "./syncPlan";

export interface Account {
  uid: string;
  name: string;
  email: string;
}

/** 同步流程只依賴這個介面，測試時換成記憶體版本 */
export interface CloudClient {
  account(): Account | undefined;
  signIn(): Promise<Account>;
  signOut(): Promise<void>;
  /**
   * 讀取、決定、寫入在同一個雲端交易內；decide 可能因為另一台同時寫入而重跑。
   * known 是上次同步的內容，雲端版本號沒變時直接使用，不必重新下載。
   */
  update(
    uid: string,
    known: CloudSave | undefined,
    decide: (cloud: CloudSave | undefined) => SyncPlan,
  ): Promise<SyncPlan>;
  /** 再次確認身分後，刪除雲端資料與登入紀錄 */
  deleteAccount(): Promise<void>;
}

/** Google 登入的方式：網頁開視窗，App 用系統的帳號選單 */
export interface GoogleIdentity {
  auth(app: FirebaseApp): Auth;
  signIn(auth: Auth): Promise<User>;
  /** 刪除帳號前，再登入一次確認身分 */
  confirm(user: User): Promise<void>;
  signOut?(): Promise<void>;
}

/** 雲端資料來自較新版本的遊戲 */
export class OutdatedError extends Error {
  override name = "OutdatedError";
}

/** 2：加入貼紙；3：加入公主；4：加入公主的任務。舊版 App 不認得新的資料，讓它先更新再同步，才不會把資料刪掉 */
const FORMAT_VERSION = 4;
/** 單一文件上限 1 MB，所以星星紀錄分頁存；每頁約 130 KB */
const PAGE_SIZE = 500;

interface Head {
  formatVersion: number;
  saveId: string;
  revision: number;
  modifiedAt: string;
  pages: number;
  /** 星星紀錄以外的資料 */
  game: string;
}

export async function connectCloud(
  config: FirebaseOptions,
  identity: GoogleIdentity,
  emulator = false,
): Promise<CloudClient> {
  const app = initializeApp(config);
  const auth = identity.auth(app);
  const db = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  await auth.authStateReady();

  const headOf = (uid: string) => doc(db, "families", uid);
  const pageOf = (uid: string, page: number) => doc(db, "families", uid, "pages", String(page));
  const textOf = (page: DocumentSnapshot): string => (page.data()?.entries as string) ?? "[]";

  return {
    account: () => (auth.currentUser ? toAccount(auth.currentUser) : undefined),
    signIn: async () => toAccount(await identity.signIn(auth)),
    async signOut() {
      await signOut(auth);
      await identity.signOut?.();
    },

    update: (uid, known, decide) =>
      runTransaction(db, async (tx) => {
        const head = (await tx.get(headOf(uid))).data() as Head | undefined;
        if (head && head.formatVersion > FORMAT_VERSION) throw new OutdatedError();
        const unchanged =
          known && head?.saveId === known.saveId && head.revision === known.revision;
        const before = unchanged
          ? paginate(known.data.transactions)
          : await Promise.all(
              Array.from({ length: head?.pages ?? 0 }, async (_, i) =>
                textOf(await tx.get(pageOf(uid, i))),
              ),
            );
        const plan = decide(unchanged ? known : head && toSave(head, before));
        if (plan.kind === "save" && plan.upload) {
          const { saveId, revision, modifiedAt, data } = plan.save;
          const { transactions, ...game } = data;
          const after = paginate(transactions);
          tx.set(headOf(uid), {
            formatVersion: FORMAT_VERSION,
            saveId,
            revision,
            modifiedAt,
            pages: after.length,
            game: JSON.stringify(game),
          } satisfies Head);
          after.forEach((entries, i) => {
            if (entries !== before[i]) tx.set(pageOf(uid, i), { entries });
          });
          for (let i = after.length; i < before.length; i++) tx.delete(pageOf(uid, i));
        }
        return plan;
      }),

    async deleteAccount() {
      const user = auth.currentUser;
      if (!user) throw new Error("尚未登入");
      await identity.confirm(user);
      const head = (await getDoc(headOf(user.uid))).data() as Head | undefined;
      for (let i = 0; i < (head?.pages ?? 0); i++) await deleteDoc(pageOf(user.uid, i));
      await deleteDoc(headOf(user.uid));
      await deleteUser(user);
    },
  };
}

const toAccount = (user: User): Account => ({
  uid: user.uid,
  name: user.displayName ?? "",
  email: user.email ?? "",
});

function paginate(transactions: StarTransaction[]): string[] {
  const pages: string[] = [];
  for (let i = 0; i < transactions.length; i += PAGE_SIZE) {
    pages.push(JSON.stringify(transactions.slice(i, i + PAGE_SIZE)));
  }
  return pages;
}

function toSave(head: Head, pages: string[]): CloudSave {
  const { saveId, revision, modifiedAt } = head;
  const game = JSON.parse(head.game) as object;
  const transactions = pages.flatMap((page) => JSON.parse(page) as unknown[]);
  return { saveId, revision, modifiedAt, data: readGameData({ ...game, transactions }) };
}
