import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { Path, Svg } from "react-native-svg";
import type { Thing } from "@game/features/vocabulary/vocabulary";

/**
 * 「找找看」的圖，正方形去背；美術畫好一張就在這裡加一行，會取代表情符號。
 * 清單和規格在 docs/word-pictures.md。
 */
const PICTURES: Record<string, ImageSourcePropType> = {
  star: require("../../../public/ui/star.webp"),
  balloon: require("../../../public/toys/balloon.webp"),
  robot: require("../../../public/toys/robot.webp"),
  acorn: require("../../../public/words/acorn.webp"),
  bamboo: require("../../../public/words/bamboo.webp"),
  bed: require("../../../public/words/bed.webp"),
  blanket: require("../../../public/words/blanket.webp"),
  cup: require("../../../public/words/cup.webp"),
  door: require("../../../public/words/door.webp"),
  "dragon-boat": require("../../../public/words/dragon-boat.webp"),
  gingerbread: require("../../../public/words/gingerbread.webp"),
  helmet: require("../../../public/words/helmet.webp"),
  jellyfish: require("../../../public/words/jellyfish.webp"),
  lamp: require("../../../public/words/lamp.webp"),
  "lion-dance": require("../../../public/words/lion-dance.webp"),
  mask: require("../../../public/words/mask.webp"),
  mirror: require("../../../public/words/mirror.webp"),
  "moon-rabbit": require("../../../public/words/moon-rabbit.webp"),
  nest: require("../../../public/words/nest.webp"),
  paddle: require("../../../public/words/paddle.webp"),
  pajamas: require("../../../public/words/pajamas.webp"),
  pillow: require("../../../public/words/pillow.webp"),
  pomelo: require("../../../public/words/pomelo.webp"),
  "rice-ball": require("../../../public/words/rice-ball.webp"),
  "rice-dumpling": require("../../../public/words/rice-dumpling.webp"),
  river: require("../../../public/words/river.webp"),
  rock: require("../../../public/words/rock.webp"),
  seahorse: require("../../../public/words/seahorse.webp"),
  slide: require("../../../public/words/slide.webp"),
  spaceship: require("../../../public/words/spaceship.webp"),
  starfish: require("../../../public/words/starfish.webp"),
  stocking: require("../../../public/words/stocking.webp"),
  swing: require("../../../public/words/swing.webp"),
  table: require("../../../public/words/table.webp"),
  toothbrush: require("../../../public/words/toothbrush.webp"),
  window: require("../../../public/words/window.webp"),
  worm: require("../../../public/words/worm.webp"),
};

/** 有圖、有表情符號或能直接畫出來，才能出題 */
export const canShow = ({ picture, emoji, color, shape, count, text }: Thing) =>
  picture in PICTURES || (emoji ?? color ?? shape ?? count ?? text) !== undefined;

export function WordPicture({ thing, size }: { thing: Thing; size: number }) {
  const picture = PICTURES[thing.picture];
  if (picture) {
    return <Image source={picture} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
  }
  if (thing.color) {
    return <View style={[styles.color, { width: size, height: size, borderRadius: size / 2, backgroundColor: thing.color }]} />;
  }
  if (thing.shape) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={thing.shape} fill="#6f78e0" />
      </Svg>
    );
  }
  if (thing.count) {
    // 一到四個排兩欄，更多排三或四欄，十個以上一排五個，孩子可以五個五個數
    const columns = thing.count === 1 ? 1 : thing.count <= 4 ? 2 : thing.count <= 9 ? 3 : thing.count <= 10 ? 4 : 5;
    const each = size / Math.max(columns, 2);
    return (
      <View style={[styles.many, { width: each * columns }]}>
        {Array.from({ length: thing.count }, (_, i) =>
          // 加減法的選項畫題目裡的東西，其他畫星星
          thing.emoji ? (
            <Text key={i} allowFontScaling={false} style={{ width: each, fontSize: each * 0.78, lineHeight: each, textAlign: "center" }}>
              {thing.emoji}
            </Text>
          ) : (
            <Image key={i} source={PICTURES.star!} fadeDuration={0} style={{ width: each, height: each }} />
          ),
        )}
      </View>
    );
  }
  if (thing.text) {
    return (
      // 三位數的 100 要縮小才放得進卡片
      <Text allowFontScaling={false} style={[styles.text, { fontSize: size * (thing.text.length > 2 ? 0.56 : 0.82), lineHeight: size }]}>
        {thing.text}
      </Text>
    );
  }
  return (
    <Text allowFontScaling={false} style={{ fontSize: size * 0.78, lineHeight: size, textAlign: "center" }}>
      {thing.emoji}
    </Text>
  );
}

const styles = StyleSheet.create({
  color: { borderWidth: 2, borderColor: "rgba(35, 38, 79, 0.25)" },
  many: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  text: { fontWeight: "800", color: "#3d46b8", textAlign: "center", includeFontPadding: false },
});
