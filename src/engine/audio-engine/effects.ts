import type { GameSettings } from "../../shared/types/game";
import type { Line } from "../dialogue-engine/lines";

export type SoundEffect =
  | "button"
  | "tap"
  | "addStar"
  | "subtractStar"
  | "evolving"
  | "evolved"
  | "visitor"
  | "knock";

export type AudioSettings = Pick<
  GameSettings,
  "soundEnabled" | "soundVolume" | "voiceEnabled" | "voiceVolume" | "musicEnabled" | "musicVolume"
>;

export interface Note {
  at: number;
  hz: number;
  /** 滑到這個音高 */
  toHz?: number;
  length: number;
  shape?: "sine" | "triangle";
  level?: number;
}

const scale = (notes: number[], step: number, length: number): Note[] =>
  notes.map((hz, i) => ({ at: i * step, hz, length }));

/** 音效以程式合成，不需要音檔，離線也能播放 */
export const EFFECTS: Record<SoundEffect, Note[]> = {
  button: [{ at: 0, hz: 520, toHz: 640, length: 0.06, level: 0.4 }],
  tap: [{ at: 0, hz: 420, toHz: 900, length: 0.12 }],
  addStar: scale([784, 988, 1319, 1568], 0.08, 0.22),
  subtractStar: [{ at: 0, hz: 440, toHz: 330, length: 0.35, level: 0.6 }],
  evolving: [
    { at: 0, hz: 196, toHz: 1176, length: 3.2, shape: "triangle", level: 0.5 },
    ...scale([392, 494, 587, 784, 988, 1175, 1568], 0.45, 0.4),
  ],
  evolved: [
    ...scale([523, 659, 784], 0.13, 0.2),
    ...[1047, 1319, 1568].map((hz) => ({ at: 0.42, hz, length: 0.9, level: 0.6 })),
  ],
  visitor: scale([784, 659], 0.22, 0.4),
  // 叩叩叩：很短、往下掉的低音，像敲木門
  knock: [0, 0.2, 0.4].map((at) => ({ at, hz: 420, toHz: 170, length: 0.1, shape: "triangle", level: 1.8 })),
};

export interface AudioEngine {
  /** 瀏覽器要求在使用者操作時啟用；可重複呼叫，App 不需要 */
  unlock(): void;
  configure(settings: AudioSettings): void;
  play(effect: SoundEffect): void;
  /** 重要台詞會打斷目前的語音；其他台詞遇到正在說話時略過 */
  speak(line: Line, important: boolean): void;
  hush(): void;
  /**
   * 換成這個畫面的背景音樂，回傳換回原本音樂的函式，可以直接當 useEffect 的清除函式。
   * 網頁版沒有背景音樂。
   */
  music(scene: MusicScene): () => void;
}

/** 節日場景，照一年的順序；背景圖完成後加進 RoomTheme 就會自動配上同名的音樂 */
export type Festival =
  | "lunarNewYear"
  | "lantern"
  | "childrensDay"
  | "dragonBoat"
  | "moonFestival"
  | "halloween"
  | "christmas";

/** 沒有畫面指定時播 home；bedroom 到 sea 和房間的背景同名 */
export type MusicScene =
  | "home"
  | "bedroom"
  | "garden"
  | "space"
  | "forest"
  | "sea"
  | Festival
  | "encyclopedia"
  | "visit"
  | "evolution"
  | "gift"
  | "princess";
