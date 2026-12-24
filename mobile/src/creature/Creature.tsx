import { memo } from "react";
import { View, type ViewStyle } from "react-native";
import { Ellipse, G, Path, Text as SvgText } from "react-native-svg";
import type { ActionId } from "@game/features/creature-system/actions";
import type { GearId } from "@game/features/creature-system/power";
import type { CreatureAttribute } from "@game/shared/types/game";
import { useSeason } from "../season/seasonArt";
import { Gear } from "./Gear";
import { useGrowth } from "./growth";
import { artFor, sizeOfStage } from "./creatureArt";
import { LayeredCreature } from "./LayeredCreature";
import { LAYERED_MOVES } from "./moves";
import { CANVAS, Drawing, Joint } from "./Part";

interface Props {
  /** 寬度；高度依 240:220 計算 */
  width: number;
  attribute?: CreatureAttribute;
  /** 第幾次進化的樣子；省略為第一階段 */
  stage?: number;
  action?: ActionId;
  /** 改變時動作從頭播放 */
  run?: number;
  /** 動作一直重複，用於串門子 */
  repeat?: { delayMs: number };
  worn?: readonly GearId[];
  style?: ViewStyle;
}

const NOTHING: readonly GearId[] = [];

/** 腳下的影子 */
export const Shadow = () => (
  <Drawing box={[60, 196, 120, 20]}>
    <Ellipse cx="120" cy="206" rx="56" ry="8" fill="#1c1f4d" opacity={0.5} />
  </Drawing>
);

/** 畫面上的一隻精靈：角色本體、裝備與動作道具。觸控由外層處理 */
export const Creature = memo(function Creature({
  width,
  attribute,
  stage = 1,
  action,
  run = 0,
  repeat,
  worn = NOTHING,
  style,
}: Props) {
  const art = artFor(attribute, stage);
  const gear = <Gear worn={worn} tall={art.wings === "grand"} />;
  const season = useSeason();
  // 會穿裝備的只有孩子自己的小星獸，朋友維持原本大小
  const { growth } = useGrowth();
  const scale = (worn.length > 0 ? growth : 1) * sizeOfStage(stage);
  // 節日配件照第一階段三隻星獸的頭型畫的；來玩的朋友和第二階段頭型不同，不戴
  const outfit = attribute === "FOREST" || attribute === "WATER" || stage >= 2 ? undefined : season?.outfit;
  return (
    <View
      pointerEvents="none"
      style={[
        { width, height: (width * CANVAS.height) / CANVAS.width },
        scale !== 1 && { transform: [{ scale }], transformOrigin: "50% 100%" },
        style,
      ]}
    >
      <Shadow />
      {/* 換型態時換一份元件，圖片載入狀態從頭算 */}
      <LayeredCreature
        key={`${attribute ?? "starter"}-${stage}`}
        art={art}
        outfit={outfit}
        action={action}
        run={run}
        repeat={repeat}
        gear={gear}
      />
      {action && <ActionProp action={action} run={run} />}
    </View>
  );
});

function ActionProp({ action, run }: { action: ActionId; run: number }) {
  const move = LAYERED_MOVES[action].prop;
  if (!move) return null;
  return (
    <Joint pivot={[120, 18]} move={move} run={run}>
      {(action === "watchStar" || action === "chaseStar") && (
        <Drawing box={[98, -2, 44, 44]}>
          <Path
            d="m120 0 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z"
            fill="#ffd34d"
          />
        </Drawing>
      )}
      {action === "zap" && (
        <Drawing box={[0, 50, 240, 130]}>
          <G fill="#fff3a8">
            <Path d="M34 70l14 6-6 8 16 10-24-5 6-8z" />
            <Path d="M206 60l-14 8 7 7-15 12 24-8-7-7z" />
            <Path d="M26 150l16-2-4 9 17 2-23 8 3-9z" />
          </G>
        </Drawing>
      )}
      {action === "glow" && (
        <Drawing box={[0, -6, 240, 170]}>
          <G fill="#ffd86b">
            {["40 60", "202 70", "30 130", "120 8", "214 150"].map((at) => (
              <Path
                key={at}
                d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3z"
                transform={`translate(${at})`}
              />
            ))}
          </G>
        </Drawing>
      )}
      {action === "nap" && (
        <Drawing box={[180, 0, 60, 46]}>
          <G fill="#fff" fontWeight="800">
            <SvgText x="190" y="40" fontSize="18">
              z
            </SvgText>
            <SvgText x="206" y="20" fontSize="24">
              z
            </SvgText>
          </G>
        </Drawing>
      )}
    </Joint>
  );
}
