import { memo, useState } from "react";
import { StyleSheet, View, type ImageSourcePropType } from "react-native";
import type { RoomTheme } from "@game/shared/types/game";
import { useSeason } from "../season/seasonArt";
import { CoverScene } from "../ui/Scenery";

export type Scenery = RoomTheme | "forest" | "sea";

/** 美術畫好的立體背景，1600x1600，地板從 60% 高開始 */
const PHOTOS: Record<Scenery, ImageSourcePropType> = {
  bedroom: require("../../../public/backgrounds/room-bedroom.webp"),
  garden: require("../../../public/backgrounds/room-garden.webp"),
  space: require("../../../public/backgrounds/room-space.webp"),
  forest: require("../../../public/backgrounds/room-forest.webp"),
  sea: require("../../../public/backgrounds/room-sea.webp"),
};
const IMAGE_FLOOR = 0.6;
/** 地板佔房間下方 38%，玩具和精靈的位置都照這條線擺 */
const FLOOR_LINE = 0.62;

/** 圖片載入前先看到的地板色 */
const FLOOR: Record<Scenery, string> = {
  bedroom: "#e0ae7c",
  garden: "#8ed071",
  space: "#aaa7d8",
  forest: "#8bc46c",
  sea: "#f3d58e",
};

export const RoomBackdrop = memo(function RoomBackdrop({ scenery }: { scenery: Scenery }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  // 節日期間臥室換成節日版；其他場景維持原樣
  const holiday = useSeason()?.bedroom;
  const photo = scenery === "bedroom" && holiday ? holiday : PHOTOS[scenery];
  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: FLOOR[scenery] }]}
      pointerEvents="none"
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      <CoverScene
        source={photo}
        ratio={1}
        width={size.width}
        height={size.height}
        imageAnchor={IMAGE_FLOOR}
        screenAnchor={size.height * FLOOR_LINE}
      />
    </View>
  );
});
