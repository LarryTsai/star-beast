import { Image, StyleSheet, View } from "react-native";
import { actionSpec, type ActionId } from "@game/features/creature-system/actions";
import { Shadow } from "../creature/Creature";
import { boxOf, pivotOf } from "../creature/creatureArt";
import { SWAY, WHOLE_MOVES } from "../creature/moves";
import { CANVAS, Joint, placeAt } from "../creature/Part";
import { motion, type Pose } from "../motion";
import type { GuestArt } from "./seasonArt";

/* 手臂往上最多 20 度、往下 11 度，頭左右 5 度，超過會露出衣服的接縫 */
const loop = (poses: Record<number, Pose>, ms: number) => motion(poses, { ms, times: "infinite" });
const WAVE = loop({ 0: { rotate: -4 }, 50: { rotate: 18 }, 100: { rotate: -4 } }, 900);
const GREET = loop({ 0: { rotate: 3 }, 50: { rotate: -16 }, 100: { rotate: 3 } }, 1300);
const NOD = loop({ 0: { rotate: -3 }, 50: { rotate: 4 }, 100: { rotate: -3 } }, 2200);

interface Props {
  width: number;
  art: GuestArt;
  action?: ActionId;
  repeat?: { delayMs: number };
}

/** 節日才會來玩的客人，例如聖誕老公公；圖層比精靈少，所以動作也簡單一點 */
export function SeasonGuest({ width, art, action, repeat }: Props) {
  const asleep = action !== undefined && actionSpec(action).eyes === "closed";
  const layer = (name: keyof GuestArt["images"]) => (
    <Image source={art.images[name]!} style={placeAt(boxOf(art, name)) as object} fadeDuration={0} />
  );
  return (
    <View pointerEvents="none" style={{ width, height: (width * CANVAS.height) / CANVAS.width }}>
      <Shadow />
      <Joint pivot={[120, 204]} move={action && WHOLE_MOVES[action]} repeat={repeat}>
        <Joint pivot={pivotOf(art, "body")} move={SWAY.breath}>
          <Joint pivot={pivotOf(art, "armL")} move={asleep ? undefined : WAVE}>
            {layer("armL")}
          </Joint>
          <Joint pivot={pivotOf(art, "armR")} move={asleep ? undefined : GREET}>
            {layer("armR")}
          </Joint>
          {layer("body")}
          <Joint pivot={pivotOf(art, "head")} move={asleep ? undefined : NOD}>
            {layer("head")}
            {art.images.faceBlink && (
              <View style={[StyleSheet.absoluteFill, { opacity: asleep ? 1 : 0 }]}>{layer("faceBlink")}</View>
            )}
          </Joint>
        </Joint>
      </Joint>
    </View>
  );
}
