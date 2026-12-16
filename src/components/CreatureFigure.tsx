import type { ActionId } from "../features/creature-system/actions";
import type { GearId } from "../features/creature-system/power";
import type { CreatureAttribute } from "../shared/types/game";
import { creatureArt } from "./creatureArt";
import { CreatureGear } from "./CreatureGear";
import { LayeredCreature } from "./LayeredCreature";
import { PlaceholderCreature } from "./PlaceholderCreature";

interface Props {
  attribute?: CreatureAttribute;
  action?: ActionId;
  /** 改變時動作從頭播放 */
  run: number;
  worn?: readonly GearId[];
}

/** 畫面上的一隻精靈：角色本體、動作道具與觸控區 */
export function CreatureFigure({ attribute, action, run, worn = [] }: Props) {
  const art = creatureArt(attribute);
  const gear = worn.length > 0 && <CreatureGear worn={worn} />;
  return (
    <svg viewBox="0 0 240 220" aria-hidden="true">
      <ellipse cx="120" cy="206" rx="56" ry="8" fill="#1c1f4d" opacity="0.5" />
      {art ? (
        <LayeredCreature art={art} action={action} run={run} gear={gear} />
      ) : (
        <PlaceholderCreature key={run} attribute={attribute} action={action} gear={gear} />
      )}
      <g key={`props-${run}`} className={action && `act-${action}`}>
        {(action === "watchStar" || action === "chaseStar") && (
          <path
            className="prop-star"
            d="m120 0 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z"
            fill="#ffd34d"
          />
        )}
        {action === "zap" && (
          <g className="sparks" fill="#fff3a8">
            <path d="M34 70l14 6-6 8 16 10-24-5 6-8z" />
            <path d="M206 60l-14 8 7 7-15 12 24-8-7-7z" />
            <path d="M26 150l16-2-4 9 17 2-23 8 3-9z" />
          </g>
        )}
        {action === "glow" && (
          <g className="sparkles" fill="#ffd86b">
            {["40 60", "202 70", "30 130", "120 8", "214 150"].map((at) => (
              <path key={at} d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3z" transform={`translate(${at})`} />
            ))}
          </g>
        )}
        {action === "nap" && (
          <g className="zzz" fill="#fff" fontWeight="800">
            <text x="190" y="40" fontSize="18">z</text>
            <text x="206" y="20" fontSize="24">z</text>
          </g>
        )}
      </g>
      {/* 觸控區固定不動，且比可見部位大，方便幼兒點擊 */}
      <g className="zones">
        <rect data-part="body" x="38" y="126" width="164" height="60" />
        <rect data-part="head" x="38" y="16" width="164" height="112" />
        <rect data-part="feet" x="54" y="180" width="132" height="40" />
        <rect data-part="tail" x="176" y="104" width="64" height="76" />
      </g>
    </svg>
  );
}
