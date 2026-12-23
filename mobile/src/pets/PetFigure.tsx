import { memo } from "react";
import { Image, Text, type ImageSourcePropType } from "react-native";
import { petById } from "@game/features/pets/pets";

/** 小寵物的立體圖，正方形、底部貼齊地面；畫好一隻就在這裡加一行，會取代表情符號 */
const PHOTOS: Record<string, ImageSourcePropType> = {};

export const PetFigure = memo(function PetFigure({ petId, size }: { petId: string; size: number }) {
  const photo = PHOTOS[petId];
  if (photo) {
    return <Image source={photo} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
  }
  return (
    <Text
      accessible={false}
      style={{ width: size, height: size, fontSize: size * 0.78, lineHeight: size, textAlign: "center" }}
    >
      {petById(petId)?.emoji}
    </Text>
  );
});
