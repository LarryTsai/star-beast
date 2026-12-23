import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { EGG_DAYS, type Pet } from "@game/features/pets/pets";
import { numberInChinese } from "@game/features/star-collection/collection";
import { motion, play, useStill } from "../motion";
import { Ceremony } from "../ui/Ceremony";
import { Reveal } from "../ui/Reveal";
import { COLORS, useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";
import { PetFigure } from "./PetFigure";
import { StarEgg } from "./StarEgg";

interface Props {
  /** 先存好再揭曉；回傳孵出的小寵物，失敗時為 undefined */
  onHatch(): Promise<Pet | undefined>;
  onClose(hatched: boolean): void;
}

/** 數到三敲開，順便練習數數 */
const TAPS = 3;
/** 先說「喀啦喀啦」，再說出小寵物的名字 */
const CRACK_MS = 2400;

const INVITE = motion({ 25: { rotate: -6 }, 50: { rotate: 6 }, 75: { rotate: -3 } }, { ms: 1300, times: "infinite" });
const SHAKE = motion(
  { 20: { rotate: -12, scale: 1.06 }, 45: { rotate: 10, scale: 1.08 }, 70: { rotate: -6 } },
  { ms: 500 },
);

export function EggHatching({ onHatch, onClose }: Props) {
  const audio = useAudio();
  useEffect(() => audio.music("gift"), [audio]);
  const still = useStill();
  const { width, height } = useLayout();
  const [taps, setTaps] = useState(0);
  const [phase, setPhase] = useState<"closed" | "saving" | "open">("closed");
  const [pet, setPet] = useState<Pet>();
  const [failed, setFailed] = useState(false);
  const nameTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(nameTimer.current), []);
  const size = Math.min(width * 0.5, height * 0.3, 260);

  async function knock() {
    if (phase !== "closed") return;
    const count = Math.min(taps + 1, TAPS);
    setTaps(count);
    audio.play("tap");
    audio.speak({ id: `number-${count}`, text: numberInChinese(count) }, true);
    if (count < TAPS) return;
    setPhase("saving");
    const hatched = await onHatch();
    setFailed(!hatched);
    if (!hatched) {
      setTaps(0);
      setPhase("closed");
      return;
    }
    setPet(hatched);
    setPhase("open");
    audio.play("evolved");
    audio.speak(pickLine("eggCrack"), true);
    nameTimer.current = setTimeout(() => audio.speak({ id: `pet-${hatched.id}`, text: hatched.name }, true), CRACK_MS);
  }

  return (
    <Ceremony onBack={() => phase !== "saving" && onClose(phase === "open")}>
      {phase === "open" && pet ? (
        <>
          <T heading live center size={1.8}>{`哇！是${pet.name}！`}</T>
          <Reveal size={size}>
            <PetFigure petId={pet.id} size={size} />
          </Reveal>
          <T center size={1.1} color={COLORS.muted}>
            {`${pet.name}會住在你的家，一起玩喔！`}
          </T>
          <Button kind="primary" size={1.4} onPress={() => onClose(true)} style={styles.confirm}>
            歡迎你！
          </Button>
        </>
      ) : (
        <>
          <T heading center size={1.8}>
            數到三，敲敲星星蛋！
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="敲一下星星蛋" onPress={() => void knock()}>
            <Animated.View style={still ? undefined : play(taps > 0 ? SHAKE : INVITE, taps)}>
              <StarEgg grown={EGG_DAYS} ready size={size} />
            </Animated.View>
          </Pressable>
          <T bold live center size={2.6} color={COLORS.star}>
            {failed && taps === 0 ? "再試一次！" : taps > 0 ? String(taps) : "點一點"}
          </T>
          <Button kind="quiet" disabled={phase === "saving"} onPress={() => onClose(false)}>
            等一下再敲
          </Button>
        </>
      )}
    </Ceremony>
  );
}

const styles = StyleSheet.create({
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
});
