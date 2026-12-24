import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import {
  actionSpec,
  type ActionId,
} from "@game/features/creature-system/actions";
import { play, useStill, type Motion } from "../motion";
import type { Outfit } from "../season/seasonArt";
import { LAYERED_MOVES, SWAY, type Joint as JointName } from "./moves";
import { Drawing, Joint, placeAt } from "./Part";
import {
  boxOf,
  pivotOf,
  type CreatureArt,
  type LayerName,
} from "./creatureArt";

interface Props {
  art: CreatureArt;
  /** 節日的帽子和圍巾 */
  outfit?: Outfit;
  action?: ActionId;
  run: number;
  repeat?: { delayMs: number };
  gear: ReactNode;
}

const FACES = [
  "faceBlink",
  "faceLaugh",
  "faceSurprised",
  "faceThinking",
  "faceYawn",
] as const;

/** 表情圖的眼睛和嘴巴是同一張；undefined 為頭部原圖的睜眼微笑 */
function faceOf(
  action: ActionId | undefined,
): (typeof FACES)[number] | undefined {
  if (!action) return undefined;
  const { eyes, mouth } = actionSpec(action);
  if (mouth === "flat") return "faceThinking";
  if (eyes === "closed") return mouth === "open" ? "faceYawn" : "faceBlink";
  if (eyes === "wide") return "faceSurprised";
  if (mouth === "open") return "faceLaugh";
  return eyes === "happy" ? "faceBlink" : undefined;
}

/** 翅膀拍動的方式，左、右 */
const FLAPS = {
  small: [SWAY.flapLeft, SWAY.flapRight],
  soft: [SWAY.softFlapLeft, SWAY.softFlapRight],
  grand: [SWAY.grandFlapLeft, SWAY.grandFlapRight],
} as const;

const LoadedContext = createContext<() => void>(() => undefined);
const ArtContext = createContext<CreatureArt | undefined>(undefined);

const Layer = memo(function Layer({ name }: { name: LayerName }) {
  const onLoaded = useContext(LoadedContext);
  const art = useContext(ArtContext)!;
  return (
    <Image
      source={art.images[name]}
      style={placeAt(boxOf(art, name)) as object}
      fadeDuration={0}
      onLoadEnd={onLoaded}
    />
  );
});

/** 節日配件；座標和角色圖層相同 */
function Accessory({ outfit, name }: { outfit: Outfit; name: "hat" | "neck" }) {
  const onLoaded = useContext(LoadedContext);
  return (
    <Image
      source={outfit[name]!}
      style={placeAt(boxOf(outfit, name)) as object}
      fadeDuration={0}
      onLoadEnd={onLoaded}
    />
  );
}

/** 每張圖載入的速度不同；全部到齊才一起出現，不會先看到一條尾巴 */
function WhenLoaded({
  layers,
  children,
}: {
  layers: number;
  children: ReactNode;
}) {
  const loaded = useRef(0);
  const [complete, setComplete] = useState(false);
  // 萬一有圖片沒有回報載入完成，也不能讓精靈一直不見
  useEffect(() => {
    const timer = setTimeout(() => setComplete(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  const onLoaded = useCallback(() => {
    loaded.current += 1;
    if (loaded.current >= layers) setComplete(true);
  }, [layers]);
  return (
    <LoadedContext.Provider value={onLoaded}>
      <View style={[StyleSheet.absoluteFill, { opacity: complete ? 1 : 0 }]}>
        {children}
      </View>
    </LoadedContext.Provider>
  );
}

export function LayeredCreature({ art, outfit, action, run, repeat, gear }: Props) {
  const still = useStill();
  const moves = action ? LAYERED_MOVES[action] : {};
  const face = faceOf(action);
  const flap = FLAPS[art.wings ?? "small"];
  // 帽子取代額頭的星星，張數不變；圍巾多一張
  const layers = Object.keys(art.images).length + (outfit?.neck ? 1 : 0);

  /** 外層是持續的輕微擺動，內層疊加動作；兩層都一直存在，圖片才不會重新載入而閃爍 */
  const joint = (
    pivot: LayerName,
    sway: Motion | undefined,
    name: JointName | undefined,
    children: ReactNode,
  ) => (
    <Joint pivot={pivotOf(art, pivot)} move={sway}>
      <Joint
        pivot={pivotOf(art, pivot)}
        move={name && moves[name]}
        run={run}
        repeat={repeat}
      >
        {children}
      </Joint>
    </Joint>
  );

  return (
    <ArtContext.Provider value={art}>
      <WhenLoaded layers={layers}>
        <Joint pivot={[120, 204]} move={moves.whole} run={run} repeat={repeat}>
          {gear}
          <Joint pivot={pivotOf(art, "body")} move={SWAY.breath}>
            {art.images.wingL && (
              <Joint pivot={pivotOf(art, "wingL")} move={flap[0]}>
                <Layer name="wingL" />
              </Joint>
            )}
            {art.images.wingR && (
              <Joint pivot={pivotOf(art, "wingR")} move={flap[1]}>
                <Layer name="wingR" />
              </Joint>
            )}
            {joint(
              "tail",
              SWAY.tail,
              "tail",
              <>
                <Layer name="tail" />
                <Joint pivot={pivotOf(art, "tailStar")} move={SWAY.tailStar}>
                  <Layer name="tailStar" />
                </Joint>
              </>,
            )}
            {joint("armL", undefined, "armLeft", <Layer name="armL" />)}
            {joint("armR", undefined, "armRight", <Layer name="armR" />)}
            <Layer name="body" />
            <Joint pivot={pivotOf(art, "bellyStar")} move={SWAY.glow}>
              <BellyGlow center={pivotOf(art, "bellyStar")} />
            </Joint>
            <Layer name="bellyStar" />
            {outfit?.neck && <Accessory outfit={outfit} name="neck" />}
            {joint(
              "head",
              SWAY.head,
              "head",
              <>
                {joint("earL", SWAY.earLeft, "earLeft", <Layer name="earL" />)}
                {joint(
                  "earR",
                  SWAY.earRight,
                  "earRight",
                  <Layer name="earR" />,
                )}
                <Layer name="head" />
                {FACES.map((name) => {
                  const blinking = !face && name === "faceBlink" && !still;
                  return (
                    <Animated.View
                      key={name}
                      style={[
                        StyleSheet.absoluteFill,
                        { opacity: name === face ? 1 : 0 },
                        blinking ? play(SWAY.blink) : undefined,
                      ]}
                    >
                      <Layer name={name} />
                    </Animated.View>
                  );
                })}
                {outfit?.hat ? (
                  <Accessory outfit={outfit} name="hat" />
                ) : (
                  <Layer name="crown" />
                )}
              </>,
            )}
          </Joint>
        </Joint>
      </WhenLoaded>
    </ArtContext.Provider>
  );
}

const GLOW_R = 21.6;

const BellyGlow = memo(function BellyGlow({
  center: [GLOW_X, GLOW_Y],
}: {
  center: [number, number];
}) {
  return (
    <Drawing box={[GLOW_X - GLOW_R, GLOW_Y - GLOW_R, GLOW_R * 2, GLOW_R * 2]}>
      <Defs>
        <RadialGradient
          id="glow"
          cx={GLOW_X}
          cy={GLOW_Y}
          r={GLOW_R}
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#fff3a8" stopOpacity="0.8" />
          <Stop offset="0.5" stopColor="#ffd84d" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#ffd84d" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={GLOW_X} cy={GLOW_Y} r={GLOW_R} fill="url(#glow)" />
    </Drawing>
  );
});
