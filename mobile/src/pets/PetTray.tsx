import { Pressable, StyleSheet, View } from "react-native";
import type { Food } from "@game/features/pets/petPlay";
import { petById } from "@game/features/pets/pets";
import { ToyFigure } from "../room/ToyFigure";
import { Picture } from "../room/WordPicture";
import { COLORS } from "../ui/theme";
import { T } from "../ui/ui";
import type { PetPlay } from "./usePetPlay";

const PICTURE = 46;

interface Props {
  playing: PetPlay;
  onFeed(food: Food): void;
  onPlay(): void;
}

/** 點小寵物後的一排大按鈕：猜牠愛吃什麼，或一起玩；還不識字的孩子看圖按 */
export function PetTray({ playing, onFeed, onPlay }: Props) {
  const name = petById(playing.record.petId)?.name ?? "小寵物";
  const eating = playing.act === "eat";
  return (
    <View pointerEvents="box-none" style={styles.tray} accessibilityLabel={`和${name}玩什麼`}>
      {!playing.fed &&
        playing.foods.map((food) => {
          const refused = playing.refused.includes(food);
          return (
            <Pressable
              key={food.id}
              accessibilityRole="button"
              accessibilityLabel={`給${name}吃${food.name}`}
              accessibilityState={{ disabled: refused }}
              disabled={refused}
              onPress={() => onFeed(food)}
              style={({ pressed }) => [styles.choice, refused && styles.refused, pressed && styles.pressed]}
            >
              <Picture picture={food.id} size={PICTURE} />
              <T bold center size={0.8} color={COLORS.ink}>
                {food.name}
              </T>
            </Pressable>
          );
        })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`和${name}一起玩`}
        disabled={eating}
        onPress={onPlay}
        style={({ pressed }) => [styles.choice, styles.play, pressed && styles.pressed]}
      >
        <ToyFigure toyId="ball" size={PICTURE} />
        <T bold center size={0.8} color={COLORS.ink}>
          一起玩
        </T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // 放在對話框下面，不擋住地板上的小寵物
  tray: { position: "absolute", left: 8, right: 8, top: 66, flexDirection: "row", justifyContent: "center", gap: 6 },
  choice: { flex: 1, maxWidth: 110, minHeight: 80, alignItems: "center", justifyContent: "center", gap: 2, paddingVertical: 6, borderRadius: 18, borderWidth: 3, borderColor: "#fff", backgroundColor: "#fffdf4" },
  play: { borderColor: COLORS.star, backgroundColor: "#fff0b3" },
  refused: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.92 }] },
});
