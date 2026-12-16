import { createContext, useContext } from "react";
import { css, type CSSAnimationKeyframes } from "react-native-reanimated";

/** 一格姿勢；x、y 以 240×220 的角色畫布為單位，其餘沒寫的維持原樣 */
export interface Pose {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
}

type Curve = "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out";

interface Timing {
  ms: number;
  curve?: Curve;
  /** 省略為一次 */
  times?: number | "infinite";
  alternate?: boolean;
  delayMs?: number;
  /** 播完停在最後一格；預設回到原樣 */
  stay?: boolean;
}

export type Motion = Timing & { frames: [object, object] };

const CANVAS = { width: 240, height: 220 };

/**
 * 定義一段動作，數字鍵為百分比。動畫由 Reanimated 在畫面執行緒播放，不受遊戲程式影響。
 * 所有變形一律依固定順序寫齊，原生端才能直接內插，不必換算矩陣。
 * 同一段準備兩份：重播時換另一份，就會從頭開始，而且不用重建圖片。
 */
export function motion(poses: Record<number, Pose>, timing: Timing): Motion {
  const all: Record<number, Pose> = { 0: {}, 100: {}, ...poses };
  const list = Object.values(all);
  const uses = (...names: (keyof Pose)[]) => list.some((pose) => names.some((n) => pose[n] !== undefined));
  const keyframes = () => {
    const frames: Record<string, object> = {};
    for (const [percent, pose] of Object.entries(all)) {
      const { x = 0, y = 0, rotate = 0, scale = 1, scaleX = 1, scaleY = 1, opacity = 1 } = pose;
      const transform = [
        uses("x") && { translateX: `${((x / CANVAS.width) * 100).toFixed(3)}%` },
        uses("y") && { translateY: `${((y / CANVAS.height) * 100).toFixed(3)}%` },
        uses("rotate") && { rotate: `${rotate}deg` },
        uses("scale", "scaleX") && { scaleX: scale * scaleX },
        uses("scale", "scaleY") && { scaleY: scale * scaleY },
      ].filter(Boolean);
      frames[`${percent}%`] = {
        ...(transform.length > 0 ? { transform } : {}),
        ...(uses("opacity") ? { opacity } : {}),
      };
    }
    return css.keyframes(frames as CSSAnimationKeyframes);
  };
  return { ...timing, frames: [keyframes(), keyframes()] };
}

/** 套到 Animated.View 的 style；run 改變時從頭播放 */
export function play(move: Motion | undefined, run = 0, repeat?: { delayMs: number }) {
  if (!move) return undefined;
  const { frames, ms, curve = "ease-in-out", times = 1, alternate, delayMs = 0, stay } = move;
  return {
    animationName: frames[run % 2],
    animationDuration: ms,
    animationTimingFunction: curve,
    animationIterationCount: repeat ? "infinite" : times,
    animationDirection: alternate ? "alternate" : "normal",
    animationDelay: repeat ? repeat.delayMs : delayMs,
    animationFillMode: stay ? "both" : "none",
  } as object;
}

/** 家長關掉動畫，或手機設定要求減少動態時為 true */
export const StillContext = createContext(false);
export const useStill = () => useContext(StillContext);
