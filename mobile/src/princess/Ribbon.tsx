import { memo } from "react";
import { Image } from "react-native";

const RIBBON = require("../../../public/princesses/ribbon.webp");

/** 幫公主的忙得到的魔法緞帶；missing 是還沒得到的，畫得淡淡的 */
export const Ribbon = memo(function Ribbon({ size, missing = false }: { size: number; missing?: boolean }) {
  return (
    <Image
      source={RIBBON}
      fadeDuration={0}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, opacity: missing ? 0.25 : 1 }}
    />
  );
});
