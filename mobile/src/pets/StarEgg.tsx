import { memo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Defs, Ellipse, G, Path, Polygon, RadialGradient, Stop, Svg } from "react-native-svg";

/** 立體的蛋和鳥巢，畫布 100×130 */
const EGG = require("../../../public/pets/egg.webp");
/** 發光比蛋多出去多少（蛋寬的比例） */
const GLOW = 0.28;

/** 長大一天多一道裂痕，越後面越長；避開蛋殼上的星星 */
const CRACKS = [
  "M50 30 L45 38 L52 44 L47 52",
  "M65 46 L59 52 L65 58 L58 64",
  "M31 62 L38 66 L33 73 L40 78",
  "M47 52 L41 58 L48 63 L44 70 L52 75",
];

function star(cx: number, cy: number, r: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

/** 星星蛋；grown 是長大了幾天，ready 時發光。發光在蛋的後面，裂痕在前面 */
export const StarEgg = memo(function StarEgg({ grown, ready, size }: { grown: number; ready: boolean; size: number }) {
  const box = { width: size, height: size * 1.3 };
  return (
    <View style={box}>
      {ready && (
        // 蛋的圖幾乎填滿畫布，光要比蛋大一圈才看得到
        <Svg
          style={{ position: "absolute", left: -size * GLOW, top: -size * GLOW, width: size * (1 + 2 * GLOW), height: size * (1.3 + 2 * GLOW) }}
          viewBox="0 0 100 130"
          preserveAspectRatio="none"
        >
          <Defs>
            <RadialGradient id="eggGlow" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0.55" stopColor="#fff3a0" stopOpacity="0.95" />
              <Stop offset="1" stopColor="#fff3a0" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={50} cy={65} rx={50} ry={65} fill="url(#eggGlow)" />
        </Svg>
      )}
      <Image source={EGG} fadeDuration={0} accessibilityIgnoresInvertColors style={box} />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 130">
        <G stroke="#8a5a2b" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" fill="none">
          {CRACKS.slice(0, Math.max(0, grown - 1)).map((d) => (
            <Path key={d} d={d} />
          ))}
        </G>
      </Svg>
    </View>
  );
});

/** 蛋下面的進度：長大一天亮一顆星星 */
export function EggDays({ grown, days, size }: { grown: number; days: number; size: number }) {
  return (
    <Svg width={size * days} height={size} viewBox={`0 0 ${days * 20} 20`}>
      {Array.from({ length: days }, (_, i) => (
        <Polygon
          key={i}
          points={star(10 + i * 20, 10.5, 9)}
          fill={i < grown ? "#ffd23f" : "rgba(255,255,255,0.55)"}
          stroke={i < grown ? "#e09a00" : "#9aa0c8"}
          strokeWidth={1.4}
        />
      ))}
    </Svg>
  );
}
