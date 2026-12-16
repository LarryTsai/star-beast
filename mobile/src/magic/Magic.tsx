import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { SPELLS, type Spell } from "@game/features/creature-system/spells";
import { useStill } from "../motion";
import { COLORS } from "../ui/theme";
import { T } from "../ui/ui";
import type { MagicShowing } from "./useMagic";

/** 選咒語的一排大按鈕；還不識字的孩子看圖按 */
export function SpellTray({ onCast }: { onCast(spell: Spell): void }) {
  return (
    <View style={styles.tray} accessibilityLabel="選一個咒語">
      {SPELLS.map((spell) => (
        <Pressable
          key={spell.id}
          accessibilityRole="button"
          accessibilityLabel={`唸咒語：${spell.name}`}
          onPress={() => onCast(spell)}
          style={({ pressed }) => [styles.spell, pressed && styles.pressed]}
        >
          <Text allowFontScaling={false} style={styles.emoji}>
            {spell.emoji}
          </Text>
          <T bold center size={0.66} color={COLORS.ink}>
            {spell.name}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const PIECES = 14;
const LOOK: Record<Spell["id"], { pieces: string[]; path: "fall" | "rise" | "burst"; flash: string }> = {
  transform: { pieces: ["⭐", "✨", "🌟"], path: "burst", flash: "#fffbe6" },
  shine: { pieces: ["✨", "⭐", "🌟", "💫"], path: "fall", flash: "#fff3a8" },
  thunder: { pieces: ["⚡"], path: "fall", flash: "#ffffff" },
  treats: { pieces: ["🎈", "🍬", "🧸", "🎂", "🍭", "⚽"], path: "fall", flash: "#ffd6e4" },
  bubbles: { pieces: [], path: "rise", flash: "#cdefff" },
};

const PATHS = {
  fall: css.keyframes({
    "0%": { opacity: 1, transform: [{ translateY: -70 }, { rotate: "0deg" }] },
    "80%": { opacity: 1 },
    "100%": { opacity: 0, transform: [{ translateY: 760 }, { rotate: "320deg" }] },
  }),
  rise: css.keyframes({
    "0%": { opacity: 0.95, transform: [{ translateY: 0 }, { scale: 0.5 }] },
    "80%": { opacity: 0.9 },
    "100%": { opacity: 0, transform: [{ translateY: -760 }, { scale: 1.2 }] },
  }),
  burst: css.keyframes({
    "0%": { opacity: 1, transform: [{ translateY: 0 }, { scale: 0.3 }] },
    "70%": { opacity: 1 },
    "100%": { opacity: 0, transform: [{ translateY: -230 }, { scale: 1.3 }] },
  }),
};
const FLASH = css.keyframes({ "0%": { opacity: 0.9 }, "100%": { opacity: 0 } });

/** 蓋在精靈上面的魔法特效，播完自己消失，不會擋住觸控 */
export const MagicShow = memo(function MagicShow({ showing }: { showing?: MagicShowing }) {
  const still = useStill();
  if (!showing || still) return null;
  return <Pieces key={showing.run} id={showing.spell.id} />;
});

function Pieces({ id }: { id: Spell["id"] }) {
  const { pieces, path, flash } = LOOK[id];
  const [seeds] = useState(() => Array.from({ length: PIECES }, () => ({ x: Math.random(), wait: Math.random(), size: Math.random() })));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: flash }, { animationName: FLASH, animationDuration: 700, animationTimingFunction: "ease-out", animationFillMode: "both" }]}
      />
      {seeds.map(({ x, wait, size }, i) => {
        const moving = {
          animationName: PATHS[path],
          animationDuration: path === "burst" ? 1400 : 1900 + wait * 900,
          animationDelay: path === "burst" ? 0 : wait * 1300,
          animationTimingFunction: path === "fall" ? ("ease-in" as const) : ("ease-out" as const),
          animationFillMode: "both" as const,
        };
        if (path === "burst") {
          return (
            <View key={i} style={[styles.center, { transform: [{ rotate: `${(360 / PIECES) * i}deg` }] }]}>
              <Animated.Text style={[styles.piece, moving]}>{pieces[i % pieces.length]}</Animated.Text>
            </View>
          );
        }
        const at = { left: `${4 + x * 86}%` as const };
        const width = 22 + size * 34;
        return pieces.length === 0 ? (
          <Animated.View key={i} style={[styles.bubble, at, { width, height: width, borderRadius: width }, moving]} />
        ) : (
          <Animated.Text key={i} style={[styles.piece, styles.falling, at, moving]}>
            {pieces[i % pieces.length]}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tray: { position: "absolute", left: 6, right: 6, bottom: 108, flexDirection: "row", justifyContent: "center", gap: 5 },
  spell: { flex: 1, maxWidth: 110, minHeight: 72, alignItems: "center", justifyContent: "center", gap: 2, paddingVertical: 6, borderRadius: 18, borderWidth: 3, borderColor: COLORS.star, backgroundColor: "#fff" },
  pressed: { transform: [{ scale: 0.92 }] },
  emoji: { fontSize: 28, lineHeight: 36 },
  piece: { fontSize: 34, lineHeight: 42 },
  falling: { position: "absolute", top: 0 },
  center: { position: "absolute", left: "50%", top: "62%", width: 44, height: 44, marginLeft: -22, alignItems: "center", justifyContent: "center" },
  bubble: { position: "absolute", bottom: -50, borderWidth: 3, borderColor: "#ffffff", backgroundColor: "rgba(160, 225, 255, 0.55)" },
});
