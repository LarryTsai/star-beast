import { memo } from "react";
import { Image, StyleSheet, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { Circle, Ellipse, G, Path, Text as SvgText } from "react-native-svg";
import type { PrincessMove } from "@game/features/princesses/princesses";
import { Shadow } from "../creature/Creature";
import { SWAY } from "../creature/moves";
import { CANVAS, Drawing, Joint, placeAt } from "../creature/Part";
import { motion, play, useStill } from "../motion";
import { ARMS, BODIES, DRAWN, EYES_CLOSED, HEADS, type Piece } from "./princessArt";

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
const NOD = motion({ 0: { rotate: -1.5 }, 50: { rotate: 2 }, 100: { rotate: -1.5 } }, { ms: 2600, times: "infinite" });
/** 右手的動作；左手用同樣的角度反過來 */
const arm = (side: 1 | -1) => ({
  wave: motion({ 20: { rotate: -75 }, 40: { rotate: -110 }, 60: { rotate: -75 }, 80: { rotate: -110 } }, { ms: MOVE_MS.wave }),
  curtsy: motion({ 35: { rotate: -28 * side }, 65: { rotate: -28 * side } }, { ms: MOVE_MS.curtsy }),
  hug: motion({ 25: { rotate: -70 * side }, 80: { rotate: -70 * side } }, { ms: MOVE_MS.hug }),
  dance: motion({ 25: { rotate: -60 * side }, 75: { rotate: -20 * side } }, { ms: MOVE_MS.dance / 4, times: 4 }),
  twirl: motion({ 20: { rotate: -65 * side }, 80: { rotate: -65 * side } }, { ms: MOVE_MS.twirl }),
});
const RIGHT = arm(1);
const LEFT = arm(-1);
/** 袖口中間，手從這裡轉 */
const ELBOW = { L: [90.8, 126.2], R: [149.7, 126.2] } satisfies Record<string, [number, number]>;
const NECK: [number, number] = [120, 105];

/** 畫面上的一位公主：身體和洋裝、兩隻手、頭。觸控由外層處理 */
export const PrincessFigure = memo(function PrincessFigure({ width, princessId, dressId, move, run = 0, style }: Props) {
  const head = HEADS[princessId];
  const look = LOOKS[princessId];
  const motif = DRAWN.has(dressId) ? undefined : MOTIFS[dressId];
  return (
    <View pointerEvents="none" style={[{ width, height: (width * CANVAS.height) / CANVAS.width }, style]}>
      <Shadow />
      <Joint pivot={[120, 206]} move={move && WHOLE[move]} run={run}>
        <Joint pivot={[120, 206]} move={BREATH}>
          {!head && look && (
            <Joint pivot={NECK} move={NOD}>
              <BackHair look={look} />
            </Joint>
          )}
          <Joint pivot={ELBOW.L} move={move && move !== "wave" && move !== "walk" ? LEFT[move] : undefined} run={run}>
            <Layer piece={ARMS.L} />
          </Joint>
          <Joint pivot={ELBOW.R} move={move && move !== "walk" ? RIGHT[move] : undefined} run={run}>
            <Layer piece={ARMS.R} />
          </Joint>
          <Layer piece={BODIES[dressId] ?? BODIES.apple!} />
          {motif && (
            <Text allowFontScaling={false} style={[styles.motif, { fontSize: width * 0.1, lineHeight: width * 0.15 }]}>
              {motif}
            </Text>
          )}
          <Joint pivot={NECK} move={NOD}>
            {head ? <Face piece={head} closed={move === "hug" || move === "curtsy"} /> : look && <Head look={look} />}
          </Joint>
        </Joint>
      </Joint>
    </View>
  );
});

const Layer = memo(function Layer({ piece: { source, box } }: { piece: Piece }) {
  return <Image source={source} style={placeAt(box) as object} resizeMode="stretch" fadeDuration={0} />;
});

/** 所有公主的五官都在同一個位置，閉眼共用一張；平常眨眼，開心時一直閉著 */
function Face({ piece, closed }: { piece: Piece; closed: boolean }) {
  const still = useStill();
  return (
    <>
      <Layer piece={piece} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: closed ? 1 : 0 }, closed || still ? undefined : play(SWAY.blink)]}>
        <Layer piece={EYES_CLOSED} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  motif: { position: "absolute", left: 0, right: 0, top: "70%", textAlign: "center" },
});

/*
 * 以下是正式圖還沒好時的代替圖：頭用畫的，洋裝是換顏色再加圖案。
 * 圖放進 docs 後執行 scripts/cut-princess.py 就會換掉。
 */

interface Look {
  hair: string;
  style: "short" | "bun" | "long" | "buns";
  ornament: string;
}
const LOOKS: Record<string, Look> = {
  cinderella: { hair: "#a8683c", style: "bun", ornament: "👑" },
  "sleeping-beauty": { hair: "#e79a68", style: "long", ornament: "🌹" },
  mermaid: { hair: "#4fb8a3", style: "long", ornament: "🐚" },
  thumbelina: { hair: "#c08a55", style: "short", ornament: "🌷" },
  kaguya: { hair: "#1f1d2e", style: "long", ornament: "🌙" },
  star: { hair: "#b79be8", style: "buns", ornament: "⭐" },
};

const MOTIFS: Record<string, string> = {
  apple: "🍎",
  rose: "🌹",
  rainbow: "🌈",
  strawberry: "🍓",
  snowflake: "❄️",
  gold: "✨",
  lavender: "💜",
  butterfly: "🦋",
  "cherry-blossom": "🌸",
  ballet: "🩰",
  ocean: "🐚",
  cupcake: "🧁",
  sunflower: "🌻",
  forest: "🍃",
  "night-sky": "🌟",
  plum: "🌺",
  candy: "🍭",
  "star-beast": "⭐",
  "red-cape": "🧺",
  unicorn: "🦄",
  peacock: "🦚",
  "swan-lake": "🦢",
  "desert-jewel": "👑",
  blueberry: "🫐",
  pajamas: "🌙",
  raincoat: "🦆",
  school: "🎒",
  christmas: "🎄",
  halloween: "🎃",
};

const SKIN = "#ffdcc4";

const BackHair = memo(function BackHair({ look: { hair, style } }: { look: Look }) {
  if (style !== "long") return null;
  return (
    <Drawing box={[68, 20, 104, 140]}>
      <Path d="M76 66C70 110 74 138 82 152H158C166 138 170 110 164 66Z" fill={hair} />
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
