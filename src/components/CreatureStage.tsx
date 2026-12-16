import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { actionSpec, type TouchPart } from "../features/creature-system/actions";
import type { Power } from "../features/creature-system/power";
import type { CreatureAttribute } from "../shared/types/game";
import type { CreatureControl } from "../features/creature-system/useCreature";
import { VisitScene } from "../features/social-system/VisitScene";
import { CreatureFigure } from "./CreatureFigure";

const HOLD_MS = 600;

type Props = Pick<CreatureControl, "behavior" | "speech" | "visit" | "flight" | "touch"> & {
  attribute?: CreatureAttribute;
  power: Power;
  /** 還沒取名時為空字串 */
  petName: string;
  onRename(): void;
  /** 房間背景與首頁上的其他物件 */
  children: ReactNode;
};

export function CreatureStage({ attribute, power, petName, onRename, children, behavior, speech, visit, flight, touch }: Props) {
  const hold = useRef<number>(undefined);
  const pressed = useRef<TouchPart>(undefined);
  /** 每次觸碰都在手指位置冒出愛心，即使精靈正忙也有立即回饋 */
  const [heart, setHeart] = useState({ id: 0, x: 0, y: 0 });
  const release = () => {
    clearTimeout(hold.current);
    pressed.current = undefined;
  };
  useEffect(() => () => clearTimeout(hold.current), []);

  function press(event: PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    setHeart(({ id }) => ({ id: id + 1, x: event.clientX - box.x, y: event.clientY - box.y }));
    const zone = (event.target as Element).closest("[data-part]");
    // 訪客在場時不分部位，整個畫面都能摸
    if (!zone && !visit) return;
    pressed.current = (zone?.getAttribute("data-part") ?? "body") as TouchPart;
    clearTimeout(hold.current);
    hold.current = window.setTimeout(() => {
      release();
      touch("hold");
    }, HOLD_MS);
  }

  function lift() {
    const part = pressed.current;
    release();
    if (part) touch(part);
  }

  const duration = behavior.action ? (actionSpec(behavior.action).durationMs ?? 0) : 0;

  return (
    <section className="stage" aria-label="精靈">
      {children}
      <p className={`bubble ${speech.line ? "" : "hidden"} ${visit ? `from-${speech.who}` : ""}`} role="status">
        {speech.line?.text}
      </p>
      <div
        className="creature"
        role="button"
        tabIndex={0}
        aria-label="摸摸精靈"
        style={{ "--duration": `${duration}ms` } as CSSProperties}
        onPointerDown={press}
        onPointerUp={lift}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault();
          touch("body");
        }}
      >
        {visit ? (
          <VisitScene
            event={visit.event}
            host={{ attribute, worn: power.worn }}
            guest={{ attribute: visit.visitor.attribute }}
          />
        ) : (
          <CreatureFigure attribute={attribute} action={behavior.action} run={behavior.run} worn={power.worn} />
        )}
        {heart.id > 0 && (
          <span key={heart.id} className="heart" style={{ left: heart.x, top: heart.y }} aria-hidden="true">
            ♥
          </span>
        )}
      </div>
      <button className="name-tag" onClick={onRename} aria-label={`${petName || "還沒有名字"}，第 ${power.level} 級，取名字`}>
        <strong>{petName || "取名字"}</strong>
        <span>第 {power.level} 級</span>
      </button>
      {Array.from({ length: flight.count }, (_, i) => (
        <span
          key={`${flight.id}-${i}`}
          className="flying-star"
          style={{ animationDelay: `${i * 120}ms`, left: `${42 + i * 8}%` }}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </section>
  );
}
