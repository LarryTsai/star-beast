import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { makePacks, type StickerPack } from "@game/features/stickers/stickers";
import type { Sticker } from "@game/shared/types/game";
import { motion, play, useStill } from "../motion";
import { Ceremony } from "../ui/Ceremony";
import { Reveal } from "../ui/Reveal";
import { COLORS, useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";
import { StickerFigure, StickerPackFigure } from "./StickerFigure";

interface Props {
  stickers: readonly Sticker[];
  /** 還有幾包可以拆 */
  waiting: number;
  /** 先存好再揭曉；回傳是否成功 */
  onOpen(picture: string): Promise<boolean>;
  /** 有拆開時帶最後拆到的貼紙 */
  onClose(picture?: string): void;
}

/** 音效響完再唸單字 */
const NAME_MS = 900;
const FLOAT = motion({ 50: { y: -10, rotate: 2 } }, { ms: 1800, times: "infinite" });

export function StickerOpening({ stickers, waiting, onOpen, onClose }: Props) {
  const audio = useAudio();
  useEffect(() => audio.music("gift"), [audio]);
  useEffect(() => audio.speak(pickLine("toyBox"), true), [audio]);
  const still = useStill();
  const { width, height } = useLayout();
  const [packs, setPacks] = useState(() => makePacks(stickers));
  const [opened, setOpened] = useState<StickerPack>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const size = Math.min(width * 0.5, height * 0.34, 280);
  const packWidth = Math.min((width - 32 - 24) / 3, height * 0.36, 180);

  async function choose(pack: StickerPack) {
    if (saving) return;
    setSaving(true);
    audio.play("tap");
    const saved = await onOpen(pack.thing.picture);
    setSaving(false);
    setFailed(!saved);
    if (!saved) return;
    setOpened(pack);
    audio.play("evolved");
    timer.current = setTimeout(() => audio.speak(pack.thing.answer, true), NAME_MS);
  }

  function again() {
    clearTimeout(timer.current);
    setPacks(makePacks(stickers));
    setOpened(undefined);
  }

  return (
    <Ceremony onBack={() => !saving && onClose(opened?.thing.picture)}>
      {opened ? (
        <>
          <T heading live center size={1.7}>
            {opened.thing.answer.text}
          </T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`再聽一次 ${opened.thing.name}`}
            onPress={() => audio.speak(opened.thing.answer, true)}
          >
            <Reveal size={size}>
              <StickerFigure thing={opened.thing} size={size} />
            </Reveal>
          </Pressable>
          <Button kind="primary" size={1.4} onPress={() => onClose(opened.thing.picture)} style={styles.confirm}>
            貼到貼紙簿
          </Button>
          {waiting > 0 && (
            <Button kind="pink" size={1.2} onPress={again} style={styles.confirm}>
              再拆一包！
            </Button>
          )}
        </>
      ) : (
        <>
          <T heading live center size={1.8}>
            {failed ? "再試一次！" : "選一包貼紙！"}
          </T>
          <View style={styles.packs}>
            {packs.map((pack, i) => (
              <Pressable
                key={pack.page.topic.id}
                accessibilityRole="button"
                accessibilityLabel={`拆開${pack.page.topic.name}貼紙`}
                disabled={saving}
                onPress={() => void choose(pack)}
              >
                <Animated.View style={still ? undefined : [play(FLOAT), { animationDelay: i * 250 }]}>
                  <StickerPackFigure topic={pack.page.topic} width={packWidth} />
                </Animated.View>
              </Pressable>
            ))}
          </View>
          <T center size={1.1} color={COLORS.star}>
            {`還有 ${waiting} 包可以拆`}
          </T>
          <Button kind="quiet" disabled={saving} onPress={() => onClose()}>
            等一下再拆
          </Button>
        </>
      )}
    </Ceremony>
  );
}

const styles = StyleSheet.create({
  packs: { flexDirection: "row", justifyContent: "center", gap: 12, paddingVertical: 24 },
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
});
