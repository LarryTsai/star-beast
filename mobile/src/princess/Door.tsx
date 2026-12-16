import { memo } from "react";
import { Circle, Path, Rect, Svg } from "react-native-svg";

/** 公主在外面敲的城堡小門 */
export const Door = memo(function Door({ size }: { size: number }) {
  return (
    <Svg width={size * 0.76} height={size} viewBox="0 0 76 100">
      <Path d="M4 98V40C4 18 18 3 38 3S72 18 72 40V98Z" fill="#8a5a3c" />
      <Path d="M11 98V41C11 23 22 11 38 11S65 23 65 41V98Z" fill="#ff9dbd" />
      <Path d="M38 11V98M11 62H65" stroke="#e0719a" strokeWidth={2.5} />
      <Path d="M38 44C32 37 24 40 25 46C26 52 34 55 38 59C42 55 50 52 51 46C52 40 44 37 38 44Z" fill="#fff" />
      <Circle cx={56} cy={72} r={4.5} fill="#ffd34d" />
      <Rect x={0} y={94} width={76} height={6} rx={3} fill="#6b4530" />
    </Svg>
  );
});
