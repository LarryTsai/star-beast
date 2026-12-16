import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";

const STORE = "diary";
const MAX_NOTES = 60;
/** 遊戲程式停住超過這麼久，就記一筆 */
const STALL_MS = 2500;

interface Session {
  startedAt: string;
  /** 正在前景使用；下次開啟時還是 true，代表上次沒有正常離開 */
  open: boolean;
  notes: string[];
}

const now = () => new Date().toISOString().slice(0, 19);
const session: Session = { startedAt: now(), open: AppState.currentState === "active", notes: [] };
let previous: Session | undefined;
let saving: ReturnType<typeof setTimeout> | undefined;

function save() {
  clearTimeout(saving);
  saving = undefined;
  void AsyncStorage.setItem(STORE, JSON.stringify(session)).catch(() => undefined);
}

/** 記下剛才在做什麼，只存在這支手機，當機時才知道停在哪裡 */
export function note(text: string) {
  session.notes.push(`${now()} ${text}`);
  session.notes.splice(0, session.notes.length - MAX_NOTES);
  saving ??= setTimeout(save, 400);
}

/** 上次不正常結束的紀錄；正常離開時為 undefined */
export const lastCrash = () => (previous?.open ? previous : undefined);

export async function startDiary() {
  try {
    const stored = await AsyncStorage.getItem(STORE);
    if (stored) previous = JSON.parse(stored) as Session;
  } catch (error) {
    console.warn("讀不到上次的紀錄", error);
  }
  save();
  let lastBeat = Date.now();
  AppState.addEventListener("change", (state) => {
    session.open = state === "active";
    lastBeat = Date.now();
    // 進入背景後計時器可能會停，所以馬上存
    note(state === "active" ? "回到遊戲" : "離開遊戲");
    save();
  });

  setInterval(() => {
    const gap = Date.now() - lastBeat;
    lastBeat = Date.now();
    if (gap > STALL_MS && session.open) note(`停住 ${Math.round(gap / 1000)} 秒`);
  }, 1000);

  const { ErrorUtils } = globalThis as unknown as {
    ErrorUtils?: {
      getGlobalHandler(): (error: unknown, fatal?: boolean) => void;
      setGlobalHandler(handler: (error: unknown, fatal?: boolean) => void): void;
    };
  };
  const usual = ErrorUtils?.getGlobalHandler();
  ErrorUtils?.setGlobalHandler((error, fatal) => {
    noteError(error);
    save();
    usual?.(error, fatal);
  });
}

/** 自己重新開啟（換新版）之前呼叫，才不會被當成當機 */
export async function closeDiary() {
  session.open = false;
  await AsyncStorage.setItem(STORE, JSON.stringify(session)).catch(() => undefined);
}

export function noteError(error: unknown) {
  note(`錯誤：${error instanceof Error ? `${error.name} ${error.message}\n${(error.stack ?? "").slice(0, 600)}` : String(error)}`);
}

export const describeSession = ({ startedAt, notes }: Session) => `開始：${startedAt}\n${notes.join("\n")}`;
