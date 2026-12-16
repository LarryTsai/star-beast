import { memo } from "react";
import { Image, type ImageSourcePropType } from "react-native";

/** 正方形、底部貼齊地面；新玩具要在這裡加一行 */
const PHOTOS: Record<string, ImageSourcePropType> = {
  ball: require("../../../public/toys/ball.webp"),
  balloon: require("../../../public/toys/balloon.webp"),
  blocks: require("../../../public/toys/blocks.webp"),
  teddy: require("../../../public/toys/teddy.webp"),
  car: require("../../../public/toys/car.webp"),
  robot: require("../../../public/toys/robot.webp"),
  train: require("../../../public/toys/train.webp"),
  piano: require("../../../public/toys/piano.webp"),
  tent: require("../../../public/toys/tent.webp"),
  rocket: require("../../../public/toys/rocket.webp"),
  slide: require("../../../public/toys/slide.webp"),
  castle: require("../../../public/toys/castle.webp"),
};

/** 只給寬度時高度相同 */
export const ToyFigure = memo(function ToyFigure({ toyId, size }: { toyId: string; size: number }) {
  return <Image source={PHOTOS[toyId]} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
});
