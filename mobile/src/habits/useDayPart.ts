import { useEffect, useState } from "react";
import { dayPartOf, type DayPart } from "@game/features/habits/dayParts";
import type { DayClock } from "@game/shared/types/game";

const CHECK_MS = 30_000;

/** 現在是一天中的哪個時段；開著遊戲跨過睡覺時間時也會跟著換 */
export function useDayPart(clock: DayClock): DayPart {
  const [part, setPart] = useState(() => dayPartOf(new Date(), clock));
  useEffect(() => {
    const check = () => setPart(dayPartOf(new Date(), clock));
    check();
    const timer = setInterval(check, CHECK_MS);
    return () => clearInterval(timer);
  }, [clock]);
  return part;
}
