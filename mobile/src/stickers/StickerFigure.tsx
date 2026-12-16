import { StyleSheet, View } from "react-native";
import type { Topic } from "@game/features/vocabulary/topics";
import type { Thing } from "@game/features/vocabulary/vocabulary";
import { WordPicture } from "../room/WordPicture";
import { COLORS } from "../ui/theme";
import { T } from "../ui/ui";

/** 白邊的貼紙 */
export function StickerFigure({ thing, size }: { thing: Thing; size: number }) {
  return (
    <View style={[styles.sticker, { width: size, height: size, borderRadius: size * 0.24 }]}>
      <WordPicture thing={thing} size={size * 0.74} />
    </View>
  );
}

/** 還沒拆的貼紙包，封面是它屬於哪一頁 */
export function StickerPackFigure({ topic, width }: { topic: Pick<Topic, "name" | "emoji">; width: number }) {
  return (
    <View style={[styles.pack, { width, height: width * 1.36, borderRadius: width * 0.1 }]}>
      <View style={[styles.seal, { height: width * 0.16 }]} />
      <T size={width / 34}>{topic.emoji}</T>
      <T bold center size={Math.min(1.1, width / 80)} color={COLORS.ink}>
        {topic.name}
      </T>
      <View style={[styles.seal, { height: width * 0.16 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  sticker: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#fff",
    boxShadow: "0 3px 8px rgba(0, 0, 0, 0.35)",
  },
  pack: {
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    backgroundColor: COLORS.pink,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
  },
  seal: { alignSelf: "stretch", backgroundColor: COLORS.star },
});
