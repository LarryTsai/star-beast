import { memo } from "react";
import { View, type ViewStyle } from "react-native";
import { Circle, Ellipse, G, Path, Text as SvgText } from "react-native-svg";
import type { PrincessMove } from "@game/features/princesses/princesses";
import { Shadow } from "../creature/Creature";
import { CANVAS, Drawing, Joint } from "../creature/Part";
import { motion } from "../motion";

interface Props {
  /** 寬度；高度依 240:220 計算 */
  width: number;
  princessId: string;
  dressId: string;
  move?: PrincessMove;
  /** 改變時動作從頭播放 */
  run?: number;
  style?: ViewStyle;
}

/** 每個動作多長；轉圈和換裝時一起用 */
export const MOVE_MS: Record<PrincessMove, number> = {
  // 和 useStroll 走到定點的時間一致
  walk: 2600,
  dance: 3200,
  twirl: 1400,
  wave: 1600,
  curtsy: 1500,
  hug: 1800,
};

const WHOLE = {
  walk: motion({ 0: { rotate: -2 }, 50: { y: -7, rotate: 2 }, 100: { rotate: -2 } }, { ms: MOVE_MS.walk / 6, times: 6 }),
  dance: motion({ 25: { x: -14, rotate: -7 }, 50: { y: -6 }, 75: { x: 14, rotate: 7 } }, { ms: MOVE_MS.dance / 4, times: 4 }),
  twirl: motion({ 25: { scaleX: 0.15, y: -6 }, 50: { scaleX: -1, y: -10 }, 75: { scaleX: 0.15, y: -6 } }, { ms: MOVE_MS.twirl / 2, times: 2, curve: "linear" }),
  wave: motion({ 50: { rotate: 3 } }, { ms: MOVE_MS.wave }),
  curtsy: motion({ 35: { scaleX: 1.05, scaleY: 0.88 }, 65: { scaleX: 1.05, scaleY: 0.88 } }, { ms: MOVE_MS.curtsy }),
  hug: motion({ 25: { scale: 1.1 }, 80: { scale: 1.1 } }, { ms: MOVE_MS.hug }),
};
const BREATH = motion({ 50: { scaleY: 1.015 } }, { ms: 3400, times: "infinite" });
const NOD = motion({ 0: { rotate: -2 }, 50: { rotate: 3 }, 100: { rotate: -2 } }, { ms: 2600, times: "infinite" });
/** 右手的動作；左手用同樣的角度反過來 */
const arm = (side: 1 | -1) => ({
  wave: motion({ 20: { rotate: -120 }, 40: { rotate: -145 }, 60: { rotate: -115 }, 80: { rotate: -145 } }, { ms: MOVE_MS.wave }),
  curtsy: motion({ 35: { rotate: -28 * side }, 65: { rotate: -28 * side } }, { ms: MOVE_MS.curtsy }),
  hug: motion({ 25: { rotate: -70 * side }, 80: { rotate: -70 * side } }, { ms: MOVE_MS.hug }),
  dance: motion({ 25: { rotate: -60 * side }, 75: { rotate: -20 * side } }, { ms: MOVE_MS.dance / 4, times: 4 }),
  twirl: motion({ 20: { rotate: -65 * side }, 80: { rotate: -65 * side } }, { ms: MOVE_MS.twirl }),
});
const RIGHT = arm(1);
const LEFT = arm(-1);

/** 畫面上的一位公主：身體和洋裝、兩隻手、頭。觸控由外層處理 */
export const PrincessFigure = memo(function PrincessFigure({ width, princessId, dressId, move, run = 0, style }: Props) {
  const look = LOOKS[princessId] ?? LOOKS["snow-white"]!;
  const outfit = OUTFITS[dressId] ?? OUTFITS.apple!;
  return (
    <View pointerEvents="none" style={[{ width, height: (width * CANVAS.height) / CANVAS.width }, style]}>
      <Shadow />
      <Joint pivot={[120, 206]} move={move && WHOLE[move]} run={run}>
        <Joint pivot={[120, 206]} move={BREATH}>
          <Joint pivot={[120, 92]} move={NOD}>
            <BackHair look={look} />
          </Joint>
          <Joint pivot={[101, 112]} move={move && move !== "wave" && move !== "walk" ? LEFT[move] : undefined} run={run}>
            <Arm side={-1} outfit={outfit} />
          </Joint>
          <Joint pivot={[139, 112]} move={move && move !== "walk" ? RIGHT[move] : undefined} run={run}>
            <Arm side={1} outfit={outfit} />
          </Joint>
          <Body outfit={outfit} />
          <Joint pivot={[120, 100]} move={NOD}>
            <Head look={look} />
          </Joint>
        </Joint>
      </Joint>
    </View>
  );
});

/*
 * 以下是 Gemini 的圖還沒好時的代替圖，頭和洋裝分開畫，任意搭配。
 * 正式的圖切好後，換成圖片即可，上面的動作不用改。
 */

interface Look {
  hair: string;
  style: "short" | "bun" | "braid" | "long" | "buns";
  ornament: string;
}
interface Outfit {
  main: string;
  trim: string;
  motif: string;
  short?: boolean;
}

const LOOKS: Record<string, Look> = {
  "snow-white": { hair: "#2d2638", style: "short", ornament: "🎀" },
  cinderella: { hair: "#a8683c", style: "bun", ornament: "👑" },
  rapunzel: { hair: "#f2c14e", style: "braid", ornament: "🌼" },
  "sleeping-beauty": { hair: "#e79a68", style: "long", ornament: "🌹" },
  mermaid: { hair: "#4fb8a3", style: "long", ornament: "🐚" },
  thumbelina: { hair: "#c08a55", style: "short", ornament: "🌷" },
  kaguya: { hair: "#1f1d2e", style: "long", ornament: "🌙" },
  star: { hair: "#b79be8", style: "buns", ornament: "⭐" },
};

const OUTFITS: Record<string, Outfit> = {
  apple: { main: "#e2434f", trim: "#fff3dc", motif: "🍎" },
  rose: { main: "#ff9dbd", trim: "#e0567f", motif: "🌹" },
  rainbow: { main: "#ffd166", trim: "#7cc6f2", motif: "🌈" },
  strawberry: { main: "#ff6f86", trim: "#63b36b", motif: "🍓" },
  snowflake: { main: "#dff1ff", trim: "#9ccbf0", motif: "❄️" },
  gold: { main: "#f5c542", trim: "#fff0b3", motif: "✨" },
  lavender: { main: "#b99bea", trim: "#efe4ff", motif: "💜" },
  butterfly: { main: "#cfa8f0", trim: "#7f6ad6", motif: "🦋" },
  "cherry-blossom": { main: "#ffc7d9", trim: "#f58cab", motif: "🌸" },
  ballet: { main: "#ffb3cf", trim: "#ffe3ee", motif: "🩰", short: true },
  ocean: { main: "#3fb9c6", trim: "#c8f4f2", motif: "🐚" },
  cupcake: { main: "#f7c6a3", trim: "#ff8fb4", motif: "🧁" },
  sunflower: { main: "#ffd84d", trim: "#8a5a2b", motif: "🌻" },
  forest: { main: "#69b36c", trim: "#d8f0c2", motif: "🍃" },
  "night-sky": { main: "#34408f", trim: "#ffe27a", motif: "🌟" },
  plum: { main: "#c92f3d", trim: "#f4c95d", motif: "🌺" },
  candy: { main: "#8fd8ea", trim: "#ff9ac1", motif: "🍭" },
  "star-beast": { main: "#8ec8f5", trim: "#ffffff", motif: "⭐" },
};

const SKIN = "#ffdcc4";

const BackHair = memo(function BackHair({ look: { hair, style } }: { look: Look }) {
  if (style === "short" || style === "bun" || style === "buns") return null;
  return (
    <Drawing box={[68, 20, 104, 140]}>
      <Path d={style === "long" ? "M76 66C70 110 74 138 82 152H158C166 138 170 110 164 66Z" : "M80 66C76 92 80 104 90 108H150C160 104 164 92 160 66Z"} fill={hair} />
    </Drawing>
  );
});

const Arm = memo(function Arm({ side, outfit }: { side: 1 | -1; outfit: Outfit }) {
  const x = 120 + side * 19;
  return (
    <Drawing box={[60, 96, 120, 64]}>
      <Path d={`M${x} 114L${x + side * 18} 140`} stroke={SKIN} strokeWidth={9} strokeLinecap="round" />
      <Circle cx={x + side * 2} cy={114} r={9} fill={outfit.main} />
    </Drawing>
  );
});

const Body = memo(function Body({ outfit: { main, trim, motif, short } }: { outfit: Outfit }) {
  const hem = short ? 168 : 198;
  return (
    <Drawing box={[60, 90, 120, 120]}>
      <Path d="M110 160V202M130 160V202" stroke={SKIN} strokeWidth={9} strokeLinecap="round" />
      <Ellipse cx="108" cy="203" rx="9" ry="5" fill={trim} />
      <Ellipse cx="132" cy="203" rx="9" ry="5" fill={trim} />
      <Path d="M114 92H126V108H114Z" fill={SKIN} />
      <Path d={`M103 106Q120 114 137 106L136 134Q${short ? 168 : 164} ${hem - 24} 168 ${hem}Q120 ${hem + 9} 72 ${hem}Q${short ? 72 : 76} ${hem - 24} 104 134Z`} fill={main} />
      <Path d={`M72 ${hem}Q120 ${hem + 9} 168 ${hem}`} stroke={trim} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M104 134Q120 140 136 134" stroke={trim} strokeWidth={5} fill="none" />
      <SvgText x={120} y={short ? 159 : 177} fontSize={short ? 18 : 24} textAnchor="middle">
        {motif}
      </SvgText>
    </Drawing>
  );
});

const Head = memo(function Head({ look: { hair, style, ornament } }: { look: Look }) {
  return (
    <Drawing box={[60, 0, 120, 160]}>
      {style === "bun" && <Circle cx={120} cy={21} r={14} fill={hair} />}
      {style === "buns" && (
        <G fill={hair}>
          <Circle cx={84} cy={34} r={14} />
          <Circle cx={156} cy={34} r={14} />
        </G>
      )}
      <Circle cx={120} cy={62} r={40} fill={hair} />
      <Circle cx={120} cy={68} r={33} fill={SKIN} />
      <Path d="M87 66C88 40 106 32 122 34C118 48 102 54 87 66Z" fill={hair} />
      <Path d="M153 66C152 42 138 33 118 34C124 48 140 52 153 66Z" fill={hair} />
      {style === "short" && (
        <G fill={hair}>
          <Circle cx={84} cy={82} r={11} />
          <Circle cx={156} cy={82} r={11} />
        </G>
      )}
      {style === "braid" && (
        <G fill={hair}>
          {[92, 106, 120, 134, 147].map((y, i) => (
            <Ellipse key={y} cx={153 - i * 2} cy={y} rx={10 - i} ry={9} />
          ))}
          <Circle cx={145} cy={154} r={4} fill="#ff8fb4" />
        </G>
      )}
      <G fill="#33285a">
        <Ellipse cx={107} cy={71} rx={5} ry={6.5} />
        <Ellipse cx={133} cy={71} rx={5} ry={6.5} />
      </G>
      <G fill="#fff">
        <Circle cx={109} cy={68.5} r={2} />
        <Circle cx={135} cy={68.5} r={2} />
      </G>
      <G fill="#ff9aa8" opacity={0.6}>
        <Circle cx={98} cy={82} r={5} />
        <Circle cx={142} cy={82} r={5} />
      </G>
      <Path d="M114 84Q120 90 126 84" stroke="#c4475e" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <SvgText x={120} y={34} fontSize={24} textAnchor="middle">
        {ornament}
      </SvgText>
    </Drawing>
  );
});
