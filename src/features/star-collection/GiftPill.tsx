import type { GameSnapshot } from "../../storage/repositories/gameRepository";
import { nextToy } from "../room/toys";
import { giftProgress, starsCollected } from "./collection";
import { GiftBox } from "./GiftBox";

/** 首頁入口，隨時看得到離下一個禮物多近 */
export function GiftPill({ snapshot, onOpen }: { snapshot: GameSnapshot; onOpen(): void }) {
  const collected = starsCollected(snapshot.transactions);
  const { ready, next } = giftProgress(collected, snapshot.settings.gifts);
  // 遊戲玩具和真實禮物，顯示比較快拿到的那個
  const remaining = Math.min(
    next?.remaining ?? Infinity,
    nextToy(collected)?.remaining ?? Infinity,
  );
  return (
    <button className={`button gift-pill ${ready.length > 0 ? "ready" : ""}`} onClick={onOpen}>
      <GiftBox rank={0} state="ready" />
      {ready.length > 0 ? "可以領禮物囉！" : Number.isFinite(remaining) ? `再 ${remaining} 顆` : "我的星星"}
    </button>
  );
}
