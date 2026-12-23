import { useEffect, useState } from "react";
import { DRESSES, dressLine, PRINCESS_CHAT, PRINCESS_TALK, type PrincessMove } from "@game/features/princesses/princesses";
import type { PrincessRecord } from "@game/shared/types/game";
import { useStroll, type Area } from "../creature/useStroll";
import { MOVE_MS } from "./PrincessFigure";

const REST_MS = { min: 1500, max: 4500 };
/** 沒人理時自己做的事；走路最常見 */
const IDLE: readonly PrincessMove[] = ["walk", "walk", "walk", "twirl", "curtsy", "wave"];
/** 一開始站在小星獸旁邊；第二、三位站另一邊和後面，不會疊在一起 */
const SPOTS = [
  { x: 0.8, far: 0.35 },
  { x: -0.8, far: 0.45 },
  { x: 0.45, far: 0.85 },
];

/** 公主自己走動；talk 讓她馬上回應孩子 */
export function usePrincess(record: PrincessRecord | undefined, area: Area, place = 0) {
  const [{ move, run }, setActing] = useState<{ move?: PrincessMove; run: number }>({ run: 0 });
  const [turn, setTurn] = useState(() => Math.floor(Math.random() * PRINCESS_CHAT.length));
  const here = record !== undefined;
  useEffect(() => {
    if (!here) return;
    const timer = move
      ? setTimeout(() => setActing((now) => ({ run: now.run })), MOVE_MS[move])
      : setTimeout(
          () => setActing((now) => ({ move: IDLE[Math.floor(Math.random() * IDLE.length)]!, run: now.run + 1 })),
          REST_MS.min + Math.random() * (REST_MS.max - REST_MS.min),
        );
    return () => clearTimeout(timer);
  }, [here, move, run]);
  const walk = useStroll({ action: move, run }, area, SPOTS[place % SPOTS.length]);

  return {
    move,
    run,
    walk,
    /** 輪流說不同的話：一起玩的話、自己童話裡的事，和身上的洋裝 */
    talk() {
      setTurn((n) => n + 1);
      const dress = DRESSES.find((d) => d.id === record?.dressId);
      const choices: (typeof PRINCESS_CHAT)[number][] = [...PRINCESS_CHAT];
      // 也說說自己童話裡的事
      for (const line of PRINCESS_TALK[record?.princessId ?? ""] ?? []) choices.push({ line, move: "wave" });
      if (dress) choices.push({ line: dressLine(dress), move: "twirl" });
      const choice = choices[turn % choices.length]!;
      setActing((now) => ({ move: choice.move, run: now.run + 1 }));
      return choice;
    },
  };
}
