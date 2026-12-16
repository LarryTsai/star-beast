import { linesOf, type Line, type LinePool } from "../../engine/dialogue-engine/lines";
import type { ActionId } from "./actions";

export interface Spell {
  id: "transform" | "shine" | "thunder" | "treats" | "bubbles";
  /** 按鈕上的咒語 */
  name: string;
  emoji: string;
  action: ActionId;
  line: Line;
}

const lineOf = (pool: LinePool, number: number): Line => linesOf(pool)[number - 1]!;

/** 孩子隨時可以按的咒語；每種有自己的動作和特效 */
export const SPELLS: readonly Spell[] = [
  { id: "transform", name: "叭哩叭哩不", emoji: "🪄", action: "celebrate", line: lineOf("spell", 1) },
  { id: "shine", name: "啾咪啾咪亮", emoji: "✨", action: "glow", line: lineOf("glow", 3) },
  { id: "thunder", name: "滋啦滋啦砰", emoji: "⚡", action: "zap", line: lineOf("zap", 3) },
  { id: "treats", name: "咕嚕咕嚕碰", emoji: "🎁", action: "dance", line: lineOf("giftSpell", 1) },
  { id: "bubbles", name: "噗嚕噗嚕咻", emoji: "🔮", action: "smallHop", line: lineOf("visitGift", 1) },
];
