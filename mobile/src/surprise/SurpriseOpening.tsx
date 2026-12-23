import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { SURPRISE_TITLES, surpriseOn } from "@game/features/surprise/surprise";
import { topicThings } from "@game/features/vocabulary/topics";
import { motion, play, useStill } from "../motion";
import { GiftBox } from "../room/GiftBox";
import { canShow, WordPicture } from "../room/WordPicture";
import { Ceremony } from "../ui/Ceremony";
import { Reveal } from "../ui/Reveal";
import { COLORS, useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";

/** 有圖或表情符號的單字；顏色、形狀、數字不適合當「今天的新單字」 */
const WORDS = topicThings().filter(
  (thing) => canShow(thing) && !thing.color && !thing.shape && thing.count === undefined && !thing.text,
);

/** 先說「今天的新單字是這個」，再唸單字 */
const INTRO_MS = 2200;

const INVITE = motion({ 30: { y: -22, rotate: 4 }, 60: {} }, { ms: 1200, times: "infinite" });

export function SurpriseOpening({ onClose }: { onClose(): void }) {
  const audio = useAudio();
  const still = useStill();
  const { width, height } = useLayout();
  const [surprise] = useState(() => surpriseOn(new Date(), WORDS.length));
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => audio.speak(pickLine("surpriseHello"), true), [audio]);
  const size = Math.min(width * 0.5, height * 0.3, 260);
  const word = surprise.kind === "word" ? WORDS[surprise.index] : undefined;

  function reveal() {
    if (open) return;
    setOpen(true);
    audio.play("evolved");
    if (surprise.kind !== "word") {
      audio.speak(surprise.line, true);
      return;
    }
    audio.speak(pickLine("surpriseWord"), true);
    if (word) timer.current = setTimeout(() => audio.speak(word.answer, true), INTRO_MS);
  }

  function replay() {
    audio.play("tap");
    if (surprise.kind !== "word") audio.speak(surprise.line, true);
    else if (word) audio.speak(word.answer, true);
  }

  return (
    <Ceremony onBack={onClose}>
      {open ? (
        <>
          <T heading live center size={1.6} color={COLORS.star}>
            {SURPRISE_TITLES[surprise.kind]}
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="再聽一次" onPress={replay}>
            <Reveal size={size}>
              {word ? (
                <WordPicture thing={word} size={size} />
              ) : (
                <Text accessible={false} style={{ fontSize: size * 0.62, lineHeight: size * 0.9, textAlign: "center" }}>
                  {surprise.kind === "word" ? "" : surprise.emoji}
                </Text>
              )}
            </Reveal>
          </Pressable>
          <View style={styles.words}>
            {word ? (
              <>
                <T heading center size={2}>
                  {word.answer.text.split("\n")[0]}
                </T>
                <T center size={1.2} color={COLORS.muted}>
                  {word.answer.text.split("\n")[1]}
                </T>
              </>
            ) : (
              <T heading center size={1.5}>
                {surprise.kind === "word" ? "" : surprise.line.text}
              </T>
            )}
          </View>
          <Button kind="primary" size={1.4} onPress={onClose} style={styles.confirm}>
            好！
          </Button>
        </>
      ) : (
        <>
          <T heading center size={1.8}>
            你看我今天找到什麼！
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="打開小驚喜" onPress={reveal}>
            <Animated.View style={still ? undefined : play(INVITE)}>
              <GiftBox rank={0} state="ready" size={size} />
            </Animated.View>
          </Pressable>
          <T bold center size={2} color={COLORS.star}>
            點一點
          </T>
        </>
      )}
    </Ceremony>
  );
}

const styles = StyleSheet.create({
  words: { gap: 4, alignItems: "center", paddingHorizontal: 12 },
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
});
