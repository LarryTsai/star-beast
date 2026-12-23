import { memo } from "react";
import { Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Stop, Svg } from "react-native-svg";

/** 蛋殼的輪廓；畫布 100×130，蛋底在 y=114，下面是鳥巢 */
const SHELL = "M50 8 C25 8 10 50 10 76 C10 100 28 114 50 114 C72 114 90 100 90 76 C90 50 75 8 50 8 Z";

/** 蛋殼上的星星花紋 */
const SPOTS = [
  { x: 36, y: 44, r: 7, color: "#ffb3c7" },
  { x: 62, y: 60, r: 9, color: "#9fd4ff" },
  { x: 34, y: 86, r: 8, color: "#c8b3ff" },
  { x: 66, y: 94, r: 6, color: "#ffd166" },
];

/** 長大一天多一道裂痕，越後面越長 */
const CRACKS = [
  "M50 30 L45 38 L52 44 L47 52",
  "M70 46 L64 52 L70 58 L63 64",
  "M28 62 L35 66 L30 73 L37 78",
  "M47 52 L41 58 L48 63 L44 70 L52 75",
];

function star(cx: number, cy: number, r: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

/** 星星蛋；grown 是長大了幾天，ready 時發光 */
export const StarEgg = memo(function StarEgg({ grown, ready, size }: { grown: number; ready: boolean; size: number }) {
  return (
    <Svg width={size} height={size * 1.3} viewBox="0 0 100 130">
      <Defs>
        <LinearGradient id="shell" x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#fffdf6" />
          <Stop offset="1" stopColor="#ffe2a8" />
        </LinearGradient>
        <RadialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fff3a0" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#fff3a0" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {ready && <Ellipse cx={50} cy={66} rx={50} ry={62} fill="url(#glow)" />}
      <Ellipse cx={50} cy={118} rx={40} ry={11} fill="#a8743f" />
      <Path d={SHELL} fill="url(#shell)" stroke="#e8b866" strokeWidth={2} />
      {SPOTS.map((s) => (
        <Polygon key={`${s.x}-${s.y}`} points={star(s.x, s.y, s.r)} fill={s.color} />
      ))}
      <G stroke="#8a5a2b" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" fill="none">
        {CRACKS.slice(0, Math.max(0, grown - 1)).map((d) => (
          <Path key={d} d={d} />
        ))}
      </G>
      <Path d="M30 108 Q50 124 70 108" stroke="#7a4f26" strokeWidth={3} fill="none" />
      <Path d="M14 114 Q32 104 50 116 Q68 104 86 114" stroke="#c48b52" strokeWidth={3} fill="none" />
    </Svg>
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
