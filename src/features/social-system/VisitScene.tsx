import type { CSSProperties } from "react";
import { CreatureFigure } from "../../components/CreatureFigure";
import type { CreatureAttribute } from "../../shared/types/game";
import { actionSpec, type ActionId } from "../creature-system/actions";
import type { GearId } from "../creature-system/power";
import { TRAVEL_MS, type VisitEvent } from "./visits";
import "./visit.css";

interface Guest {
  attribute?: CreatureAttribute;
  worn?: readonly GearId[];
}

interface Props {
  /** 省略時兩隻都在休息 */
  event?: VisitEvent;
  host: Guest;
  guest: Guest;
  /** 客人已經在場，不播進場與離場 */
  stay?: boolean;
}

const ms = (value: number) => `${value}ms`;

export function VisitScene({ event, host, guest, stay }: Props) {
  const style = {
    "--visit": ms(event?.durationMs ?? 0),
    "--travel": ms(stay ? 0 : TRAVEL_MS),
  } as CSSProperties;
  return (
    <div className={stay ? "visit stay" : "visit"} style={style}>
      <div className="visit-host">
        <Actor {...host} action={event?.hostAction} />
      </div>
      <div className="visit-guest">
        <Actor {...guest} action={event?.visitorAction} />
      </div>
      {event?.prop && (
        <span className={`visit-prop ${event.prop}`} aria-hidden="true">
          {event.prop === "star" ? "★" : ""}
        </span>
      )}
    </div>
  );
}

function Actor({ attribute, worn, action }: Guest & { action?: ActionId }) {
  const duration = (action && actionSpec(action).durationMs) ?? 0;
  return (
    <div className="actor" style={{ "--duration": ms(duration) } as CSSProperties}>
      <CreatureFigure attribute={attribute} action={action} run={0} worn={worn} />
    </div>
  );
}
