import { memo } from "react";
import { Image } from "react-native";

const DOOR = require("../../../public/princesses/door.webp");

/** 公主在外面敲的城堡小門 */
export const Door = memo(function Door({ size }: { size: number }) {
  return <Image source={DOOR} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size * 0.76, height: size }} />;
});
