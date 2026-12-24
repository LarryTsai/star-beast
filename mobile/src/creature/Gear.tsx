import { memo, type ReactNode } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";
import Animated from "react-native-reanimated";
import { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import type { GearId } from "@game/features/creature-system/power";
import rig from "../../../public/gear/rig.json";
import { play, useStill } from "../motion";
import { useGrowth } from "./growth";
import { SWAY } from "./moves";
import { CANVAS, Drawing, Joint, placeAt, type Box } from "./Part";

type Piece = keyof typeof rig;

const IMAGES: Record<Piece, ImageSourcePropType> = {
  cape: require("../../../public/gear/cape.webp"),
  aura: require("../../../public/gear/aura.webp"),
  guardian: require("../../../public/gear/guardian.webp"),
  wingL: require("../../../public/gear/wingL.webp"),
  wingR: require("../../../public/gear/wingR.webp"),
};

const boxOf = (piece: Piece) => rig[piece].box as Box;
const pivotOf = (piece: Piece) => rig[piece].pivot as [number, number];

/** 第三階段個子高、肩膀也高，披風往上移並加長，下襬仍在腳邊 */
const TALL_CAPE = { box: [45, 84, 150, 120] as Box, pivot: [120, 110] as [number, number] };

const Picture = ({ piece, box = boxOf(piece) }: { piece: Piece; box?: Box }) => (
  <View style={placeAt(box)}>
    <Image source={IMAGES[piece]} fadeDuration={0} accessibilityIgnoresInvertColors resizeMode="stretch" style={styles.fill} />
  </View>
);

/** 以某一點為中心放大，不會動；升級用 */
function Grown({ pivot: [x, y], scale, children }: { pivot: [number, number]; scale: number; children: ReactNode }) {
  if (scale === 1) return <>{children}</>;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { transformOrigin: `${(x / CANVAS.width) * 100}% ${(y / CANVAS.height) * 100}%`, transform: [{ scale }] },
      ]}
    >
      {children}
    </View>
  );
}

/** 守護星星繞著身體轉；每一顆反方向轉回來，臉才一直是正的 */
function Guardians({ count }: { count: number }) {
  const still = useStill();
  const [cx, cy] = pivotOf("guardian");
  const [, y, w, h] = boxOf("guardian");
  const radius = cy - (y + h / 2);
  return (
    <Joint pivot={[cx, cy]} move={SWAY.guardians}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i * 2 * Math.PI) / count;
        const left = cx + radius * Math.sin(angle) - w / 2;
        const top = cy - radius * Math.cos(angle) - h / 2;
        return (
          <Animated.View
            key={i}
            style={[placeAt([left, top, w, h]), { transformOrigin: "50% 50%" }, still ? undefined : play(SWAY.guardiansBack)]}
          >
            <Image source={IMAGES.guardian} fadeDuration={0} accessibilityIgnoresInvertColors resizeMode="stretch" style={styles.fill} />
          </Animated.View>
        );
      })}
    </Joint>
  );
}

/** tall 是第三階段：自己有大翅膀，不再疊光之翅膀。
 * 畫在身體後面，並跟著整體動作移動；由後到前是光環、翅膀、披風、守護星星 */
export const Gear = memo(function Gear({ worn, tall = false }: { worn: readonly GearId[]; tall?: boolean }) {
  const { grade } = useGrowth();
  // 升級時光環變大變亮、翅膀以根部為中心放大、星星變多、披風稍微變大
  const [ax, ay] = pivotOf("aura");
  const glow = 70 + grade * 12;
  const cape = tall ? TALL_CAPE : { box: boxOf("cape"), pivot: pivotOf("cape") };
  return (
    <>
      {worn.includes("aura") && (
        <Joint pivot={pivotOf("aura")} move={SWAY.aura}>
          <Grown pivot={pivotOf("aura")} scale={1 + grade * 0.1}>
            <Drawing box={[ax - glow, ay - glow, glow * 2, glow * 2]}>
              <Defs>
                <RadialGradient id="aura" cx={ax} cy={ay} r={glow} gradientUnits="userSpaceOnUse">
                  <Stop offset="0.3" stopColor="#fff0a0" stopOpacity={0.5 + grade * 0.12} />
                  <Stop offset="1" stopColor="#ffc94d" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx={ax} cy={ay} r={glow} fill="url(#aura)" />
            </Drawing>
            <View style={[StyleSheet.absoluteFill, { opacity: Math.min(1, 0.82 + grade * 0.06) }]}>
              <Picture piece="aura" />
            </View>
          </Grown>
        </Joint>
      )}
      {worn.includes("wings") &&
        !tall &&
        (["wingL", "wingR"] as const).map((piece) => (
          <Joint key={piece} pivot={pivotOf(piece)} move={piece === "wingL" ? SWAY.wingLeft : SWAY.wingRight}>
            <Grown pivot={pivotOf(piece)} scale={1 + grade * 0.12}>
              <Picture piece={piece} />
            </Grown>
          </Joint>
        ))}
      {worn.includes("cape") && (
        <Joint pivot={cape.pivot} move={SWAY.cape}>
          <Grown pivot={cape.pivot} scale={grade >= 2 ? 1.06 : 1}>
            <Picture piece="cape" box={cape.box} />
          </Grown>
        </Joint>
      )}
      {worn.includes("guardians") && <Guardians count={3 + grade} />}
    </>
  );
});

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
});
