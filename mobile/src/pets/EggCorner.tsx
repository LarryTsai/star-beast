import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import type { LinePool } from "@game/engine/dialogue-engine/lines";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { EGG_DAYS, eggState, newestPets, petById } from "@game/features/pets/pets";
import type { GameSnapshot } from "@game/storage/repositories/gameRepository";
import { motion, play, useStill } from "../motion";
import { useAudio } from "../ui/ui";
import { EggDays, StarEgg } from "./StarEgg";
import { PetFigure } from "./PetFigure";
import { PetHearts } from "./PetHearts";

interface Props {
  snapshot: GameSnapshot;
  size: number;
  /** 長滿了，孩子點下去就去孵 */
  onHatch(): void;
  /** 還沒長滿，請小星獸說說蛋的近況 */
  onTalk(pool: LinePool): void;
}

const CALL = motion({ 30: { y: -22, rotate: 5 }, 60: {} }, { ms: 1200, times: "infinite" });
const WIGGLE = motion({ 20: { rotate: -10 }, 45: { rotate: 9 }, 70: { rotate: -5 } }, { ms: 600 });
const HOP = motion({ 40: { y: -30 } }, { ms: 500, curve: "ease-out" });

/** 首頁角落的鳥巢：星星蛋和最近孵出來的小寵物 */
export function EggCorner({ snapshot, size, onHatch, onTalk }: Props) {
  const audio = useAudio();
  const still = useStill();
  const egg = eggState(snapshot.transactions, snapshot.pets, new Date());
  const [newest] = newestPets(snapshot.pets, 1);
  const [wiggles, setWiggles] = useState(0);
  const [hops, setHops] = useState(0);

  function tapEgg() {
    audio.play("button");
    if (egg.ready) {
      onHatch();
      return;
    }
    setWiggles((n) => n + 1);
    onTalk(egg.grewToday ? "eggSleep" : egg.grown === EGG_DAYS - 1 ? "eggSoon" : "eggWait");
  }

  function tapPet(petId: string) {
    audio.play("tap");
    setHops((n) => n + 1);
    const pet = petById(petId);
    audio.speak(Math.random() < 0.5 && pet ? { id: `pet-${pet.id}`, text: pet.name } : pickLine("petHello"), true);
  }

  return (
    <View style={styles.corner} pointerEvents="box-none">
      {newest && (
        <Pressable accessibilityRole="button" accessibilityLabel={petById(newest.petId)?.name} onPress={() => tapPet(newest.petId)}>
          <Animated.View style={still || hops === 0 ? undefined : play(HOP, hops)}>
            <PetFigure petId={newest.petId} size={size * 0.85} />
          </Animated.View>
          <PetHearts size={size * 0.85} run={hops} />
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={egg.ready ? "星星蛋要孵出來了，去敲敲它" : `星星蛋，長大了 ${egg.grown} 天，共 ${EGG_DAYS} 天`}
        onPress={tapEgg}
        style={styles.egg}
      >
        <Animated.View style={still ? undefined : egg.ready ? play(CALL) : wiggles > 0 ? play(WIGGLE, wiggles) : undefined}>
          <StarEgg grown={egg.grown} ready={egg.ready} size={size} />
        </Animated.View>
        <EggDays grown={egg.grown} days={EGG_DAYS} size={size / 4.4} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { flexDirection: "row", alignItems: "flex-end", gap: 2 },
  egg: { alignItems: "center", gap: 2 },
});
