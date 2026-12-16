import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { DRESSES, helloLine, type Princess } from "@game/features/princesses/princesses";
import { motion, play, useStill } from "../motion";
import { Ceremony } from "../ui/Ceremony";
import { Reveal } from "../ui/Reveal";
import { useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";
import { Door } from "./Door";
import { PrincessFigure } from "./PrincessFigure";

interface Props {
  princess: Princess;
  /** 先存好再揭曉；回傳是否成功 */
  onWelcome(princessId: string): Promise<boolean>;
  onClose(): void;
  onCloset(): void;
}

const KNOCK_EVERY_MS = 3000;
const HELLO_MS = 900;
const KNOCK = motion({ 4: { rotate: -3 }, 8: { rotate: 3 }, 12: {}, 18: { rotate: -3 }, 22: { rotate: 3 }, 26: {} }, { ms: KNOCK_EVERY_MS, times: "infinite" });

export function PrincessArrival({ princess: knocking, onWelcome, onClose, onCloset }: Props) {
  const audio = useAudio();
  useEffect(() => audio.music("princess"), [audio]);
  const still = useStill();
  const { width, height } = useLayout();
  // 開門後她就不在門外了，畫面仍要顯示她
  const [princess] = useState(knocking);
  const [phase, setPhase] = useState<"outside" | "saving" | "inside">("outside");
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const size = Math.min(width * 0.62, height * 0.38, 340);
  const hello = helloLine(princess);
  const dress = DRESSES.find((d) => d.from === princess.id);

  useEffect(() => {
    if (phase !== "outside") return;
    audio.play("knock");
    const knock = setInterval(() => audio.play("knock"), KNOCK_EVERY_MS);
    return () => clearInterval(knock);
  }, [audio, phase]);

  async function open() {
    if (phase !== "outside") return;
    setPhase("saving");
    const saved = await onWelcome(princess.id);
    setFailed(!saved);
    setPhase(saved ? "inside" : "outside");
    if (!saved) return;
    audio.play("evolved");
    timer.current = setTimeout(() => audio.speak(hello, true), HELLO_MS);
  }

  return (
    <Ceremony onBack={() => phase !== "saving" && onClose()}>
      {phase === "inside" ? (
        <>
          <T heading live center size={1.6}>
            {hello.text}
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="再聽一次" onPress={() => audio.speak(hello, true)}>
            <Reveal size={size}>
              <PrincessFigure width={size * 1.3} princessId={princess.id} dressId={dress?.id ?? ""} move="curtsy" />
            </Reveal>
          </Pressable>
          <Button kind="primary" size={1.4} onPress={onCloset} style={styles.confirm}>
            幫她換洋裝
          </Button>
          <Button kind="pink" size={1.2} onPress={onClose} style={styles.confirm}>
            一起玩
          </Button>
        </>
      ) : (
        <>
          <T heading live center size={1.8}>
            {failed ? "再試一次！" : "叩叩叩！誰來了？"}
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="打開門" onPress={() => void open()}>
            <Animated.View style={still ? undefined : play(KNOCK)}>
              <Door size={size} />
            </Animated.View>
          </Pressable>
          <T bold center size={1.4}>
            點一點，打開門
          </T>
          <Button kind="quiet" disabled={phase === "saving"} onPress={onClose}>
            等一下再開
          </Button>
        </>
      )}
    </Ceremony>
  );
}

const styles = StyleSheet.create({
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
});
