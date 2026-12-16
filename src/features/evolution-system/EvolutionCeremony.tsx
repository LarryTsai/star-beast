import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CreatureFigure } from "../../components/CreatureFigure";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { isMotionReduced } from "../../shared/motion";
import type { Creature } from "../../shared/types/game";
import { actionSpec, signatureActions, type ActionId } from "../creature-system/actions";
import { branchesOf } from "../creature-system/creatures";

interface Props {
  /** 進化前的型態 */
  current: Creature;
  stage: number;
  audio: AudioEngine;
  onChoose(creatureId: string): Promise<boolean>;
  onClose(evolved: boolean): void;
}

type Phase = "choose" | "transform" | "reveal";

const ORBIT_STARS = 8;
/** 與 ceremony.css 的 --transform 一致：先發光旋轉，再變成新型態 */
const TRANSFORM_MS = 4500;
const REDUCED_TRANSFORM_MS = 600;

export function EvolutionCeremony({ current, stage, audio, onChoose, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // 選擇存好後 current 會變成新型態，動畫仍要從舊型態開始
  const [before] = useState(current);
  const [branches] = useState(() => branchesOf(stage));
  const [choice, setChoice] = useState<Creature>();
  const [phase, setPhase] = useState<Phase>("choose");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    if (phase === "reveal") audio.play("evolved");
    if (phase !== "transform") return;
    audio.play("evolving");
    const reduced = isMotionReduced();
    const timer = setTimeout(
      () => setPhase("reveal"),
      reduced ? REDUCED_TRANSFORM_MS : TRANSFORM_MS,
    );
    return () => clearTimeout(timer);
  }, [phase, audio]);

  /** 先存好再播動畫，中途關閉也不會遺失選擇 */
  async function confirm() {
    if (!choice || saving) return;
    setSaving(true);
    const saved = await onChoose(choice.id);
    setSaving(false);
    setFailed(!saved);
    if (saved) setPhase("transform");
  }

  return (
    <dialog
      ref={ref}
      className={`ceremony ${phase}`}
      aria-label="進化"
      onCancel={(event) => {
        event.preventDefault();
        if (phase === "choose") onClose(false);
        if (phase === "reveal") onClose(true);
      }}
    >
      {phase === "choose" && (
        <>
          <h2>你想變成誰？</h2>
          <div className="branches">
            {branches.map((branch) => {
              const picked = choice?.id === branch.id;
              return (
                <button
                  key={branch.id}
                  className="branch"
                  aria-pressed={picked}
                  onClick={() => setChoice(branch)}
                >
                  <Figure creature={branch} action={picked ? signatureActions(branch)[0] : undefined} />
                  <strong>{branch.name}</strong>
                  <span>{branch.description}</span>
                </button>
              );
            })}
          </div>
          <p className="ceremony-message" role="status">
            {failed && "剛剛沒有存好，再按一次試試。"}
          </p>
          <button
            className="button primary confirm"
            disabled={!choice || saving}
            onClick={() => void confirm()}
          >
            {choice ? `變成${choice.name}！` : "先點一個看看"}
          </button>
          <button className="button quiet" onClick={() => onClose(false)}>
            等一下再選
          </button>
        </>
      )}

      {phase === "transform" && choice && (
        <div className="transformation" role="status" aria-label="正在進化">
          <div className="form-before">
            <Figure creature={before} action="evolve" />
          </div>
          <div className="form-after" aria-hidden="true">
            <Figure creature={choice} />
          </div>
          {Array.from({ length: ORBIT_STARS }, (_, i) => (
            <span
              key={i}
              className="orbit-star"
              style={{ "--angle": `${(360 / ORBIT_STARS) * i}deg` } as CSSProperties}
              aria-hidden="true"
            >
              ★
            </span>
          ))}
          <div className="flash" />
        </div>
      )}

      {phase === "reveal" && choice && (
        <>
          <h2 role="status">你變成{choice.name}了！</h2>
          <div className="revealed">
            <Figure creature={choice} action="celebrate" />
          </div>
          <p>{choice.description}</p>
          <button className="button primary confirm" autoFocus onClick={() => onClose(true)}>
            好耶！
          </button>
        </>
      )}
    </dialog>
  );
}


function Figure({ creature, action }: { creature: Creature; action?: ActionId }) {
  const duration = (action && actionSpec(action).durationMs) || 0;
  return (
    <div className="figure" style={{ "--duration": `${duration}ms` } as CSSProperties}>
      <CreatureFigure attribute={creature.attribute} action={action} run={0} />
    </div>
  );
}
