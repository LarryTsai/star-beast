import { useEffect, useRef, useState } from "react";
import type { ViewStyle } from "react-native";
import { actionSpec } from "@game/features/creature-system/actions";
import { useStill } from "../motion";

/** 走到新位置的時間，比走路動作短一點，停下來後還有一兩步原地踏 */
const WALK_MS = actionSpec("walk").durationMs! - 400;
/** 走到最裡面時縮小多少，看起來才像走遠了 */
const FAR_SHRINK = 0.24;

export interface Area {
  /** 從中間往左右各能走多遠 */
  reach: number;
  /** 最裡面比最前面高多少 */
  rise: number;
  /** 只在右邊（1）走，離中間至少 aside（0 到 1）；公主站在小星獸前面時才不會擋住牠 */
  lane?: { side: 1; aside: number };
}
/** x 從 -1（最左）到 1（最右）；far 從 0（最前面）到 1（最裡面） */
interface Spot {
  x: number;
  far: number;
}

/** 精靈或公主；action 是 walk 時換位置 */
interface Walker {
  action?: string;
  run: number;
}

const HOME: Spot = { x: 0, far: 0 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function elsewhere(from: Spot, lane?: Area["lane"]): Spot {
  // 範圍小，左右走不遠，所以前後換邊，才看得出在走
  if (lane)
    return {
      x: lane.side * (lane.aside + Math.random() * (1 - lane.aside)),
      far: from.far > 0.5 ? Math.random() * 0.4 : 0.6 + Math.random() * 0.4,
    };
  // 至少走一段看得出來的距離，不會原地踏步
  for (let tries = 0; tries < 8; tries += 1) {
    const to = { x: Math.random() * 2 - 1, far: Math.random() };
    if (Math.abs(to.x - from.x) >= 0.6) return to;
  }
  return { x: from.x > 0 ? -0.7 : 0.7, far: 0.3 };
}

/** 精靈每次做「走路」動作，就走到地上另一個位置；孩子點地板時走去那裡 */
export function useStroll({ action, run }: Walker, { reach, rise, lane }: Area, home: Spot = HOME) {
  const still = useStill();
  const [{ from, to, at }, setTrip] = useState({ from: home, to: home, at: 0 });
  const wish = useRef<Spot>(undefined);

  useEffect(() => {
    if (action !== "walk") return;
    const next = wish.current;
    wish.current = undefined;
    setTrip((trip) => ({ from: trip.to, to: next ?? elsewhere(trip.to, lane), at: Date.now() }));
    // 只在開始新動作時換位置
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const spot = still ? home : to;
  const place = ({ x, far }: Spot) => ({ x: x * reach, y: -far * rise, scale: 1 - far * FAR_SHRINK });
  const { x, y, scale } = place(spot);
  return {
    x,
    y,
    style: {
      transformOrigin: "50% 100%",
      transform: [{ translateX: x }, { translateY: y }, { scale }],
      transitionProperty: "transform",
      transitionDuration: WALK_MS,
      transitionTimingFunction: "ease-in-out",
    } as ViewStyle,
    /** 下一次走路要去的地方；x 以中間為 0，y 以腳下最前面為 0、往上為負 */
    aim(toX: number, toY: number) {
      wish.current = {
        x: reach > 0 ? clamp(toX / reach, -1, 1) : 0,
        far: rise > 0 ? clamp(-toY / rise, 0, 1) : 0,
      };
    },
    /** 現在走到哪裡了；走到一半時也能點到 */
    now() {
      if (still) return place(home);
      const done = clamp((Date.now() - at) / WALK_MS, 0, 1);
      const eased = done < 0.5 ? 2 * done * done : 1 - (2 - 2 * done) ** 2 / 2;
      return place({ x: from.x + (to.x - from.x) * eased, far: from.far + (to.far - from.far) * eased });
    },
  };
}
