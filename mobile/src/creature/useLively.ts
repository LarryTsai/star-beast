import { useEffect, useState } from "react";
import { actionSpec, type ActionId } from "@game/features/creature-system/actions";
import { finish, pickAmbient, request, RESTING, start } from "@game/engine/behavior-engine/behavior";
import type { CreatureAttribute } from "@game/shared/types/game";

const REST_MS = { min: 600, max: 2000 };

/** 首頁以外的精靈：沒人理時自己走動、跳舞；perform 讓牠馬上做指定的動作 */
export function useLively(attribute?: CreatureAttribute) {
  const [behavior, setBehavior] = useState(RESTING);
  useEffect(() => {
    const { action, run } = behavior;
    const timer = action
      ? setTimeout(() => setBehavior((b) => finish(b, run)), actionSpec(action).durationMs ?? 0)
      : setTimeout(
          () => {
            const now = performance.now();
            const next = pickAmbient(behavior, now, attribute);
            // 全部都還在冷卻時也要換一份狀態，計時器才會再跑一次
            setBehavior((b) => (next ? start(b, next, now) : { ...b }));
          },
          REST_MS.min + Math.random() * (REST_MS.max - REST_MS.min),
        );
    return () => clearTimeout(timer);
  }, [behavior, attribute]);
  return {
    behavior,
    perform: (action: ActionId) => setBehavior((b) => request({ ...b, action: undefined }, action)),
  };
}
