import { Image, type ImageSourcePropType } from "react-native";
import type { Habit } from "@game/features/habits/habits";
import { T } from "../ui/ui";

/** 好習慣卡片的立體圖，正方形、置中；新的習慣還沒有圖時用表情符號 */
const PHOTOS: Record<string, ImageSourcePropType> = {
  "morning-teeth": require("../../../public/words/toothbrush.webp"),
  "get-dressed": require("../../../public/habits/get-dressed.webp"),
  breakfast: require("../../../public/habits/breakfast.webp"),
  "wash-hands": require("../../../public/habits/wash-hands.webp"),
  "tidy-toys": require("../../../public/habits/tidy-toys.webp"),
  shoes: require("../../../public/habits/shoes.webp"),
  veggies: require("../../../public/habits/veggies.webp"),
  "help-out": require("../../../public/habits/help-out.webp"),
  "say-thanks": require("../../../public/habits/say-thanks.webp"),
  bath: require("../../../public/habits/bath.webp"),
  "night-teeth": require("../../../public/habits/night-teeth.webp"),
  potty: require("../../../public/habits/potty.webp"),
  "bed-on-time": require("../../../public/habits/bed-on-time.webp"),
};

export function HabitFigure({ habit, size }: { habit: Habit; size: number }) {
  const photo = PHOTOS[habit.id];
  if (!photo) return <T size={3.2}>{habit.emoji}</T>;
  return <Image source={photo} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
}
