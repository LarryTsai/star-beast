import type { ReactNode } from "react";
import type { CreatureAttribute } from "../shared/types/game";
import { actionSpec, type ActionId, type Eyes, type Mouth } from "../features/creature-system/actions";

interface Props {
  attribute?: CreatureAttribute;
  action?: ActionId;
  gear: ReactNode;
}

const INK = "#23264f";
const STAR = "m120 138 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z";
const BOLT = "M128 134l-24 28h14l-8 24 26-31h-15z";

interface Look {
  body: string;
  limb: string;
  belly: string;
  accent: string;
  emblem: string;
  /** 左耳；右耳為鏡像 */
  ear: string;
  tail: ReactNode;
}

const BASE: Look = {
  body: "#8fd3ff",
  limb: "#6fbcf0",
  belly: "#e8f7ff",
  accent: "#ffd34d",
  emblem: STAR,
  ear: "M82 84 66 34l44 30z",
  tail: <path d="M170 160q40-4 34-40-24 0-40 22z" fill="#ffd34d" />,
};

const LOOKS: { BASE: Look } & Record<CreatureAttribute, Look> = {
  BASE,
  LIGHTNING: {
    body: "#ff9672",
    limb: "#e5734f",
    belly: "#fff0e4",
    accent: "#ffc928",
    emblem: BOLT,
    ear: "M76 92C50 78 40 48 48 30c12 8 18 12 22 20 2-10 8-18 14-22 14 16 24 24 26 38z",
    tail: (
      <path
        d="M166 174q22 2 26-16-6-24 10-44 0 14 6 20 4-8 12-12-2 14 2 22 6-2 10-2-10 48-60 42z"
        fill="#ffc928"
      />
    ),
  },
  FOREST: {
    body: "#a4d97a",
    limb: "#7fbc57",
    belly: "#f3fbe4",
    accent: "#4f9a3c",
    emblem: "M120 136q24 14 4 46-30-14-4-46z",
    ear: "M86 82C56 78 48 50 56 34c24 2 44 18 48 34z",
    tail: <path d="M168 168q10-46 48-48 2 44-48 48z" fill="#4f9a3c" />,
  },
  WATER: {
    body: "#5fd0d0",
    limb: "#3fb0b8",
    belly: "#e4fbfa",
    accent: "#2f8fd0",
    emblem: "M120 134q18 22 18 32a18 18 0 0 1-36 0q0-10 18-32z",
    ear: "M78 96C44 96 36 70 34 54c14 2 18 8 24 12 2-12 8-16 14-20 8 12 14 22 18 34z",
    tail: <path d="M166 168q24 0 34-22-16-12-12-28 20 2 26 18 10-8 22-4-4 22-26 24-12 24-44 22z" fill="#2f8fd0" />,
  },
  STAR: {
    body: "#cdb8ff",
    limb: "#a98df0",
    belly: "#f7f1ff",
    accent: "#ffd86b",
    emblem: STAR,
    ear: "M80 88C52 66 46 22 62 12c22 8 42 34 46 56z",
    tail: (
      <>
        <path d="M168 172q36 2 38-30" fill="none" stroke="#a98df0" strokeWidth="11" strokeLinecap="round" />
        <path d="m208 106 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffd86b" />
      </>
    ),
  },
};

/** 還沒有正式分層圖的角色使用；動作樣式在 creature.css */
export function PlaceholderCreature({ attribute, action, gear }: Props) {
  const { eyes, mouth } = action
    ? actionSpec(action)
    : ({ eyes: "open", mouth: "smile" } as const);

  const look = LOOKS[attribute ?? "BASE"];

  return (
    <g className={`puppet ${action ? `act-${action}` : "resting"}`}>
      <g className="whole">
        {gear}
        <g className="tail">{look.tail}</g>
        <g className="feet" fill={look.limb}>
          <ellipse cx="94" cy="200" rx="18" ry="9" />
          <ellipse cx="146" cy="200" rx="18" ry="9" />
        </g>
        <g className="torso">
          <path className="ear" d={look.ear} fill={look.body} />
          <g transform="translate(240 0) scale(-1 1)">
            <path className="ear" d={look.ear} fill={look.body} />
          </g>
          <path
            d="M120 54c42 0 66 32 66 74s-26 70-66 70-66-28-66-70 24-74 66-74z"
            fill={look.body}
          />
          <ellipse cx="120" cy="158" rx="38" ry="32" fill={look.belly} />
          <path d={look.emblem} fill={look.accent} />
          <g className="arms" fill={look.limb}>
            <ellipse className="arm left" cx="62" cy="144" rx="10" ry="17" />
            <ellipse className="arm right" cx="178" cy="144" rx="10" ry="17" />
          </g>
          <g className="face">
            <g fill="#ff9fb2" opacity="0.8">
              <circle cx="78" cy="120" r="8" />
              <circle cx="162" cy="120" r="8" />
            </g>
            <FaceEyes eyes={eyes} />
            <FaceMouth mouth={mouth} />
          </g>
        </g>
      </g>
    </g>
  );
}

function FaceEyes({ eyes }: { eyes: Eyes }) {
  if (eyes === "happy" || eyes === "closed") {
    const bend = eyes === "happy" ? -14 : 9;
    return (
      <path
        d={`M86 104q10 ${bend} 20 0M134 104q10 ${bend} 20 0`}
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
    );
  }
  const wide = eyes === "wide";
  return (
    <g fill={INK}>
      {[96, 144].map((x) => (
        <g key={x} className={wide ? undefined : "eye"}>
          <ellipse cx={x} cy="102" rx={wide ? 11 : 8} ry={wide ? 13 : 10} />
          <circle cx={x + 3} cy="97" r={wide ? 4 : 3} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function FaceMouth({ mouth }: { mouth: Mouth }) {
  if (mouth === "open") return <path d="M106 116h28q-2 20-14 20t-14-20z" fill={INK} />;
  if (mouth === "small") return <ellipse cx="120" cy="121" rx="5" ry="6" fill={INK} />;
  return (
    <path
      d={mouth === "flat" ? "M112 121h16" : "M108 117q12 14 24 0"}
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinecap="round"
    />
  );
}
