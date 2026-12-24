import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import { signatureActions } from "@game/features/creature-system/actions";
import { branchesOf } from "@game/features/creature-system/creatures";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import type { Creature as Form } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { headroomOf } from "../creature/creatureArt";
import { useStill } from "../motion";
import { Ceremony, Glow } from "../ui/Ceremony";
import { COLORS, useLayout } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";

interface Props {
  /** 進化前的型態 */
  current: Form;
  stage: number;
  onChoose(creatureId: string): Promise<boolean>;
  onClose(evolved: boolean): void;
}

const ORBIT_STARS = 8;
/** 先發光旋轉，白光閃過後變成新型態 */
export const TRANSFORM_MS = 4500;
export const REDUCED_TRANSFORM_MS = 600;

export function EvolutionCeremony({ current, stage, onChoose, onClose }: Props) {
  const audio = useAudio();
  // 從選擇到揭曉都播進化音樂；進化音效響起時音樂會自動壓低
  useEffect(() => audio.music("evolution"), [audio]);
  const still = useStill();
  const { width, height, landscape, tablet } = useLayout();
  // 選擇存好後 current 會變成新型態，動畫仍要從舊型態開始
  const [before] = useState(current);
  const [branches] = useState(() => branchesOf(stage, current.id));
  // 只有一條路時不用選，直接準備好
  const [choice, setChoice] = useState<Form | undefined>(() => (branches.length === 1 ? branches[0] : undefined));
  const [phase, setPhase] = useState<"choose" | "transform" | "reveal">("choose");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [spell] = useState(() => pickLine("spell"));

  useEffect(() => {
    if (phase === "reveal") audio.play("evolved");
    if (phase !== "transform") return;
    audio.play("evolving");
    // 變身開始時唸咒語「叭哩叭哩不」
    audio.speak(spell, true);
    const timer = setTimeout(() => setPhase("reveal"), still ? REDUCED_TRANSFORM_MS : TRANSFORM_MS);
    return () => clearTimeout(timer);
  }, [phase, audio, still, spell]);

  /** 先存好再播動畫，中途關閉也不會遺失選擇 */
  async function confirm() {
    if (!choice || saving) return;
    setSaving(true);
    const saved = await onChoose(choice.id);
    setSaving(false);
    setFailed(!saved);
    if (saved) setPhase("transform");
  }

  const card = Math.min((width - 44) / 2, tablet ? 300 : 220, landscape ? height * 0.6 : 999);
  const big = Math.min(width * 0.78, height * 0.46, 380);

  return (
    <Ceremony
      onBack={() => {
        if (phase === "choose" && !saving) onClose(false);
        if (phase === "reveal") onClose(true);
      }}
    >
      {phase === "choose" && (
        <>
          <T heading center size={1.8}>
            {branches.length === 1 ? "要進化囉！" : "你想變成誰？"}
          </T>
          <View style={styles.branches}>
            {branches.map((branch) => {
              const picked = choice?.id === branch.id;
              return (
                <Pressable
                  key={branch.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: picked }}
                  onPress={() => {
                    audio.play("button");
                    setChoice(branch);
                  }}
                  style={[styles.branch, { width: card }, picked && styles.picked]}
                >
                  <Creature
                    width={card - 28}
                    attribute={branch.attribute}
                    stage={branch.stage}
                    action={picked ? signatureActions(branch)[0] : undefined}
                    style={{ marginTop: headroomOf(card - 28, branch.stage) }}
                  />
                  <T bold center size={1.25}>
                    {branch.name}
                  </T>
                  <T center>{branch.description}</T>
                </Pressable>
              );
            })}
          </View>
          {failed && <T live>剛剛沒有存好，再按一次試試。</T>}
          <Button
            kind="primary"
            size={1.4}
            disabled={!choice || saving}
            onPress={() => void confirm()}
            style={styles.confirm}
          >
            {choice ? `變成${choice.name}！` : "先點一個看看"}
          </Button>
          <Button kind="quiet" disabled={saving} onPress={() => onClose(false)}>
            等一下再選
          </Button>
        </>
      )}

      {phase === "transform" && choice && (
        <>
          <T heading live center size={1.8}>
            {spell.text}
          </T>
          <Transformation before={before} after={choice} size={big} reach={Math.min(width, height) * 0.46} />
        </>
      )}

      {phase === "reveal" && choice && (
        <>
          <T heading live center size={1.8}>{`你變成${choice.name}了！`}</T>
          <Creature width={big} attribute={choice.attribute} stage={choice.stage} action="celebrate" style={{ marginTop: headroomOf(big, choice.stage) }} />
          <T center>{choice.description}</T>
          <Button kind="primary" size={1.4} onPress={() => onClose(true)} style={styles.confirm}>
            好耶！
          </Button>
        </>
      )}
    </Ceremony>
  );
}

const size = (scale: number, opacity: number) => ({ opacity, transform: [{ scale }] });
const SHRINK = css.keyframes({
  "0%": size(1, 1),
  "40%": size(0.97, 1),
  "58%": size(0.92, 1),
  "74%": size(0.5, 1),
  "75%": size(0.5, 0),
  "100%": size(0.5, 0),
});
const EMERGE = css.keyframes({
  "0%": size(0.5, 0),
  "74%": size(0.5, 0),
  "75%": size(0.5, 1),
  "86%": size(1.08, 1),
  "100%": size(1, 1),
});
/** 光球慢慢包住精靈，遮住新舊型態交換的瞬間 */
const CHARGE = css.keyframes({
  "0%": size(0.2, 0),
  "20%": size(0.5, 0.35),
  "58%": size(0.95, 0.95),
  "74%": size(0.8, 1),
  "88%": size(1.5, 0),
  "100%": size(1.5, 0),
});
const FLASH = css.keyframes({
  "0%": { opacity: 0 },
  "70%": { opacity: 0 },
  "76%": { opacity: 0.85 },
  "92%": { opacity: 0 },
  "100%": { opacity: 0 },
});
const turn = (rotate: number, scale: number, opacity: number) => ({
  opacity,
  transform: [{ rotate: `${rotate}deg` }, { scale }],
});
const ORBIT = css.keyframes({
  "0%": turn(0, 1, 0),
  "15%": turn(120, 0.95, 1),
  "72%": turn(900, 0.45, 1),
  "78%": turn(960, 0.05, 0),
  "100%": turn(960, 0.05, 0),
});

interface TransformationProps {
  before: Form;
  after: Form;
  size: number;
  /** 星星環繞的半徑 */
  reach: number;
}

export function Transformation({ before, after, size: width, reach }: TransformationProps) {
  const still = useStill();
  const over = (animationName: typeof FLASH, animationTimingFunction: "ease-in" | "ease-out" | "linear") =>
    ({ animationName, animationTimingFunction, animationDuration: TRANSFORM_MS, animationFillMode: "both" }) as const;
  if (still) return <Creature width={width} attribute={after.attribute} stage={after.stage} />;
  return (
    <View style={[styles.center, { width, height: width, marginTop: headroomOf(width, after.stage) }]} accessible accessibilityLabel="正在進化">
      <Animated.View style={[styles.layer, over(SHRINK as typeof FLASH, "ease-in")]}>
        <Creature width={width} attribute={before.attribute} stage={before.stage} action="evolve" />
      </Animated.View>
      <Animated.View style={[styles.layer, over(CHARGE as typeof FLASH, "ease-in")]}>
        <Glow size={width * 1.15} color="#fffbe6" />
      </Animated.View>
      <Animated.View style={[styles.layer, over(EMERGE as typeof FLASH, "ease-out")]}>
        <Creature width={width} attribute={after.attribute} stage={after.stage} />
      </Animated.View>
      <Animated.View style={[styles.orbit, { width: reach * 2, height: reach * 2 }, over(ORBIT as typeof FLASH, "ease-in")]}>
        {Array.from({ length: ORBIT_STARS }, (_, i) => {
          const angle = (2 * Math.PI * i) / ORBIT_STARS;
          return (
            <T
              key={i}
              size={2}
              color={COLORS.star}
              style={{ position: "absolute", left: reach * (1 + Math.cos(angle)) - 16, top: reach * (1 + Math.sin(angle)) - 20 }}
            >
              ★
            </T>
          );
        })}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.flash, over(FLASH, "linear")]} />
    </View>
  );
}

const styles = StyleSheet.create({
  branches: { flexDirection: "row", gap: 12 },
  branch: { alignItems: "center", gap: 6, paddingTop: 18, paddingBottom: 14, paddingHorizontal: 10, borderWidth: 4, borderColor: "transparent", borderRadius: 24, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  picked: { borderColor: COLORS.star, backgroundColor: "rgba(255,255,255,0.2)" },
  confirm: { width: "100%", maxWidth: 420, minHeight: 68, borderRadius: 22 },
  center: { alignItems: "center", justifyContent: "center" },
  layer: { position: "absolute" },
  orbit: { position: "absolute" },
  flash: { position: "absolute", width: 3000, height: 3000, backgroundColor: "#fff" },
});
