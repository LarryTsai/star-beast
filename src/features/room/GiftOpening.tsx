import { useEffect, useRef, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { numberInChinese } from "../star-collection/collection";
import { GiftBox } from "../star-collection/GiftBox";
import { ToyFigure } from "./ToyFigure";
import { TOYS, type Toy } from "./toys";

interface Props {
  toy: Toy;
  audio: AudioEngine;
  /** 先存好再揭曉；回傳是否成功 */
  onOpen(toyId: string): Promise<boolean>;
  onClose(opened: boolean): void;
}

/** 數到三打開，順便練習數數 */
const TAPS = 3;

export function GiftOpening({ toy: waiting, audio, onOpen, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // 打開後這個玩具就不在等待清單裡，畫面仍要顯示它
  const [toy] = useState(waiting);
  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState<"closed" | "saving" | "open">("closed");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function knock() {
    if (phase !== "closed") return;
    const count = Math.min(taps + 1, TAPS);
    setTaps(count);
    audio.play("tap");
    audio.speak({ id: `number-${count}`, text: numberInChinese(count) }, true);
    if (count < TAPS) return;
    setPhase("saving");
    const saved = await onOpen(toy.id);
    setFailed(!saved);
    if (!saved) {
      setTaps(0);
      setPhase("closed");
      return;
    }
    setPhase("open");
    audio.play("evolved");
    audio.speak({ id: `toy-${toy.id}`, text: toy.name }, true);
  }

  return (
    <dialog
      ref={ref}
      className="ceremony gift-opening"
      aria-label="打開禮物"
      onCancel={(event) => {
        event.preventDefault();
        if (phase !== "saving") onClose(phase === "open");
      }}
    >
      {phase === "open" ? (
        <>
          <h2>哇！是{toy.name}！</h2>
          <div className="gift-reveal">
            <span className="gift-rays" aria-hidden="true" />
            <ToyFigure toyId={toy.id} />
          </div>
          <button className="button primary confirm" autoFocus onClick={() => onClose(true)}>
            放到我家
          </button>
        </>
      ) : (
        <>
          <h2>數到三，打開禮物！</h2>
          <button className="gift-knock" aria-label="敲一下禮物" onClick={() => void knock()}>
            <span key={taps} className={taps > 0 ? "knocked" : "inviting"}>
              <GiftBox rank={TOYS.indexOf(toy)} state="ready" />
            </span>
          </button>
          <p className="gift-count" role="status">
            {failed && taps === 0 ? "再試一次！" : taps || "點一點"}
          </p>
          <button
            className="button quiet"
            disabled={phase === "saving"}
            onClick={() => onClose(false)}
          >
            等一下再開
          </button>
        </>
      )}
    </dialog>
  );
}
