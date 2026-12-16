import { memo, type ReactNode } from "react";
import { Circle, Ellipse, G, Path } from "react-native-svg";
import { actionSpec, type ActionId, type Eyes, type Mouth } from "@game/features/creature-system/actions";
import type { CreatureAttribute } from "@game/shared/types/game";
import { PLACEHOLDER_MOVES, SWAY } from "./moves";
import { Drawing, Joint } from "./Part";

interface Props {
  attribute?: CreatureAttribute;
  action?: ActionId;
  run: number;
  repeat?: { delayMs: number };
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
  tail: <Path d="M170 160q40-4 34-40-24 0-40 22z" fill="#ffd34d" />,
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
      <Path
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
    tail: <Path d="M168 168q10-46 48-48 2 44-48 48z" fill="#4f9a3c" />,
  },
  WATER: {
    body: "#5fd0d0",
    limb: "#3fb0b8",
    belly: "#e4fbfa",
    accent: "#2f8fd0",
    emblem: "M120 134q18 22 18 32a18 18 0 0 1-36 0q0-10 18-32z",
    ear: "M78 96C44 96 36 70 34 54c14 2 18 8 24 12 2-12 8-16 14-20 8 12 14 22 18 34z",
    tail: <Path d="M166 168q24 0 34-22-16-12-12-28 20 2 26 18 10-8 22-4-4 22-26 24-12 24-44 22z" fill="#2f8fd0" />,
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
        <Path d="M168 172q36 2 38-30" fill="none" stroke="#a98df0" strokeWidth="11" strokeLinecap="round" />
        <Path d="m208 106 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffd86b" />
      </>
    ),
  },
};

type LookName = keyof typeof LOOKS;

/** 還沒有正式分層圖的角色使用 */
export function PlaceholderCreature({ attribute, action, run, repeat, gear }: Props) {
  const { eyes, mouth } = action
    ? actionSpec(action)
    : ({ eyes: "open", mouth: "smile" } as const);
  const look: LookName = attribute ?? "BASE";
  const moves = action ? PLACEHOLDER_MOVES[action] : {};
  const resting = !action;
  const again = { run, repeat };

  return (
    <Joint pivot={[120, 204]} move={moves.whole} {...again}>
      {gear}
      <Joint pivot={[172, 156]} move={resting ? SWAY.wagTail : moves.tail} {...again}>
        <Tail look={look} />
      </Joint>
      <Feet look={look} />
      <Joint pivot={[120, 198]} move={resting || action === "sit" || action === "nap" ? SWAY.torso : undefined}>
        <Joint pivot={[80, 90]} move={moves.earLeft} {...again}>
          <Ear look={look} />
        </Joint>
        <Joint pivot={[160, 90]} move={moves.earRight} {...again}>
          <Ear look={look} right />
        </Joint>
        <Body look={look} />
        <Joint pivot={[62, 132]} move={moves.armLeft} {...again}>
          <Arm look={look} x={62} />
        </Joint>
        <Joint pivot={[178, 132]} move={moves.armRight} {...again}>
          <Arm look={look} x={178} />
        </Joint>
        <Joint pivot={[120, 110]} move={moves.head} {...again}>
          <Cheeks />
          <Joint pivot={[120, 102]} move={eyes === "open" ? SWAY.eyes : undefined}>
            <EyesPart eyes={eyes} />
          </Joint>
          <MouthPart mouth={mouth} />
        </Joint>
      </Joint>
    </Joint>
  );
}

const Tail = memo(({ look }: { look: LookName }) => (
  <Drawing box={[160, 96, 80, 100]}>{LOOKS[look].tail}</Drawing>
));

const Feet = memo(({ look }: { look: LookName }) => (
  <Drawing box={[74, 189, 92, 22]}>
    <G fill={LOOKS[look].limb}>
      <Ellipse cx="94" cy="200" rx="18" ry="9" />
      <Ellipse cx="146" cy="200" rx="18" ry="9" />
    </G>
  </Drawing>
));

const Ear = memo(({ look, right }: { look: LookName; right?: boolean }) => (
  <Drawing box={right ? [128, 8, 84, 92] : [28, 8, 84, 92]}>
    <G transform={right ? "translate(240 0) scale(-1 1)" : undefined}>
      <Path d={LOOKS[look].ear} fill={LOOKS[look].body} />
    </G>
  </Drawing>
));

const Body = memo(({ look }: { look: LookName }) => (
  <Drawing box={[52, 52, 136, 148]}>
    <Path d="M120 54c42 0 66 32 66 74s-26 70-66 70-66-28-66-70 24-74 66-74z" fill={LOOKS[look].body} />
    <Ellipse cx="120" cy="158" rx="38" ry="32" fill={LOOKS[look].belly} />
    <Path d={LOOKS[look].emblem} fill={LOOKS[look].accent} />
  </Drawing>
));

const Arm = memo(({ look, x }: { look: LookName; x: number }) => (
  <Drawing box={[x - 12, 125, 24, 38]}>
    <Ellipse cx={x} cy="144" rx="10" ry="17" fill={LOOKS[look].limb} />
  </Drawing>
));

const Cheeks = memo(() => (
  <Drawing box={[68, 110, 104, 20]}>
    <G fill="#ff9fb2" opacity={0.8}>
      <Circle cx="78" cy="120" r="8" />
      <Circle cx="162" cy="120" r="8" />
    </G>
  </Drawing>
));

const EyesPart = memo(({ eyes }: { eyes: Eyes }) => (
  <Drawing box={[82, 86, 76, 32]}>
    <FaceEyes eyes={eyes} />
  </Drawing>
));

const MouthPart = memo(({ mouth }: { mouth: Mouth }) => (
  <Drawing box={[102, 112, 36, 28]}>
    <FaceMouth mouth={mouth} />
  </Drawing>
));

function FaceEyes({ eyes }: { eyes: Eyes }) {
  if (eyes === "happy" || eyes === "closed") {
    const bend = eyes === "happy" ? -14 : 9;
    return (
      <Path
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
    <G fill={INK}>
      {[96, 144].map((x) => (
        <G key={x}>
          <Ellipse cx={x} cy="102" rx={wide ? 11 : 8} ry={wide ? 13 : 10} />
          <Circle cx={x + 3} cy="97" r={wide ? 4 : 3} fill="#fff" />
        </G>
      ))}
    </G>
  );
}

function FaceMouth({ mouth }: { mouth: Mouth }) {
  if (mouth === "open") return <Path d="M106 116h28q-2 20-14 20t-14-20z" fill={INK} />;
  if (mouth === "small") return <Ellipse cx="120" cy="121" rx="5" ry="6" fill={INK} />;
  return (
    <Path
      d={mouth === "flat" ? "M112 121h16" : "M108 117q12 14 24 0"}
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinecap="round"
    />
  );
}
