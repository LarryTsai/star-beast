import { useEffect, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import type { Gift } from "../../shared/types/game";
import type { GameSnapshot } from "../../storage/repositories/gameRepository";
import { giftProgress, numberInChinese, starsCollected, starsCollectedToday } from "./collection";
import { petNameOf } from "../creature-system/creatures";
import { GiftBox } from "./GiftBox";
import { ToyShelf } from "./ToyShelf";
import { PowerSection } from "./PowerSection";
import "./collection.css";

interface Props {
  snapshot: GameSnapshot;
  audio: AudioEngine;
}

/** 剩下的星星少到能數時，直接畫出空位 */
const COUNTABLE = 10;
const COUNT_STEP_MS = 1300;

export function StarCollection({ onExit, ...props }: Props & { onExit(): void }) {
  return (
    <main className="star-collection">
      <header>
        <h1>我的星星</h1>
        <button className="button" onClick={onExit}>
          回到遊戲
        </button>
      </header>
      <StarPanels {...props} />
    </main>
  );
}

/** 數星星、玩具、禮物、能力四塊；平板首頁直接顯示，手機在獨立頁 */
export function StarPanels({ snapshot, audio }: Props) {
  const collected = starsCollected(snapshot.transactions);
  const today = starsCollectedToday(snapshot.transactions, new Date());
  return (
    <>
      <Counting total={collected} today={today} audio={audio} />
      <ToyShelf collected={collected} room={snapshot.room} />
      <Gifts collected={collected} gifts={snapshot.settings.gifts} />
      <PowerSection
        name={petNameOf(snapshot)}
        collected={collected}
      />
    </>
  );
}

function Gifts({ collected, gifts: all }: { collected: number; gifts: Gift[] }) {
  const { gifts, ready, next } = giftProgress(collected, all);
  return (
    <section aria-labelledby="gifts-title">
      <h2 id="gifts-title">爸爸媽媽的禮物</h2>
      {ready.length > 0 && (
        <p className="gift-ready">「{ready[0]!.name}」可以領囉！請爸爸媽媽送給你。</p>
      )}
      {next && (
        <>
          <p>
            再 <strong className="big-number">{next.remaining}</strong> 顆，就有「{next.gift.name}」！
          </p>
          {next.remaining <= COUNTABLE ? (
            <p className="missing-stars" aria-hidden="true">
              {"☆".repeat(next.remaining)}
            </p>
          ) : (
            <progress value={collected} max={next.gift.stars} aria-label="下一個禮物的進度" />
          )}
        </>
      )}
      {gifts.length === 0 && <p>請爸爸媽媽在家長模式加上禮物。</p>}
      {gifts.length > 0 && !next && ready.length === 0 && (
        <p>禮物都收到了，好厲害！請爸爸媽媽準備新的禮物。</p>
      )}
      <ol className="gifts">
        {gifts.map((gift, rank) => {
          const state = gift.givenAt ? "given" : gift.stars <= collected ? "ready" : "waiting";
          return (
            <li key={gift.id} className={state}>
              <GiftBox rank={rank} state={state} />
              <strong>★ {gift.stars}</strong>
              <span>{gift.name}</span>
              {state !== "waiting" && <em>{state === "given" ? "收到了" : "可以領"}</em>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface CountingProps {
  total: number;
  today: number;
  audio: AudioEngine;
}

/** 十顆一排；點星星或按按鈕，一邊亮起來一邊唸數字 */
function Counting({ total, today, audio }: CountingProps) {
  // 滿一百顆收成一顆大星星，剩下的 1–100 顆攤開來數
  const hundreds = Math.floor(Math.max(total - 1, 0) / 100);
  const base = hundreds * 100;
  const loose = total - base;
  const [count, setCount] = useState<number>();
  const [step, setStep] = useState<1 | 10>();

  const sayUpTo = (n: number) => {
    setCount(n);
    const value = base + n;
    audio.speak({ id: `number-${value}`, text: numberInChinese(value) }, true);
  };

  useEffect(() => {
    if (!step) return;
    const done = count ?? 0;
    if (done >= loose) {
      setStep(undefined);
      return;
    }
    const timer = setTimeout(
      // 十個十個數到最後不滿十顆時，改成一個一個數完
      () => sayUpTo(done + step <= loose ? done + step : done + 1),
      done === 0 ? 200 : COUNT_STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [step, count, loose]);
  useEffect(() => () => audio.hush(), [audio]);

  const start = (by: 1 | 10) => {
    audio.hush();
    setCount(undefined);
    setStep(by);
  };
  const shown = count === undefined ? (step ? 0 : total) : base + count;

  return (
    <section className="counting" aria-label="數星星">
      <p className="count-label">{count === undefined && !step ? "一共收集了" : "數到"}</p>
      <p className="count-number" role="status">
        <strong>{shown}</strong>
        <span>{numberInChinese(shown)}</span>
      </p>
      <p>{today > 0 ? `今天收集了 ${today} 顆，好棒！` : "今天還沒有收集星星，加油！"}</p>

      {hundreds > 0 && (
        <p className="hundreds" aria-label={`${hundreds} 顆大星星，每顆代表一百`}>
          {Array.from({ length: hundreds }, (_, i) => (
            <span key={i}>100</span>
          ))}
        </p>
      )}
      {loose > 0 && (
        <div className="star-rows">
          {Array.from({ length: loose }, (_, i) => {
            const n = i + 1;
            const lit = count === undefined ? !step : n <= count;
            return (
              <button
                key={n}
                className={`count-star ${lit ? "lit" : ""} ${n === count ? "now" : ""}`}
                aria-label={`第 ${base + n} 顆星星`}
                onClick={() => {
                  setStep(undefined);
                  sayUpTo(n);
                }}
              >
                ★
              </button>
            );
          })}
        </div>
      )}
      {loose > 0 && (
        <div className="count-actions">
          {step ? (
            <button className="button" onClick={() => setStep(undefined)}>
              停下來
            </button>
          ) : (
            <>
              <button className="button primary" onClick={() => start(1)}>
                一個一個數
              </button>
              {loose >= 20 && (
                <button className="button" onClick={() => start(10)}>
                  十個十個數
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
