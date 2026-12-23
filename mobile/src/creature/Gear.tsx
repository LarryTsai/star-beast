import { memo } from "react";
import { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";
import type { GearId } from "@game/features/creature-system/power";
import { useGrowth } from "./growth";
import { SWAY } from "./moves";
import { Drawing, Joint } from "./Part";

const STAR = "M0-11 3.2-3.8 11-3 5.2 2.2 6.8 10 0 6-6.8 10-5.2 2.2-11-3-3.2-3.8z";
const WING = "M104 150C70 156 46 148 36 134c8 1 14 0 18-3-18-2-34-12-40-28 8 4 16 5 22 3C18 96 4 80 2 56c30 10 78 34 102 72z";

const CENTER: [number, number] = [120, 116];

/** 畫在身體後面，並跟著整體動作移動 */
export const Gear = memo(function Gear({ worn }: { worn: readonly GearId[] }) {
  const { grade } = useGrowth();
  // 升級時光環往外擴、翅膀以根部為中心放大
  const glow = grade * 16;
  const span = 1 + grade * 0.12;
  const wingBox = (x: number, pivot: [number, number]): [number, number, number, number] => [
    pivot[0] - (pivot[0] - x) * span,
    pivot[1] - (pivot[1] - 52) * span,
    108 * span,
    106 * span,
  ];
  const grow = ([x, y]: [number, number]) => `translate(${x} ${y}) scale(${span}) translate(${-x} ${-y})`;
  return (
    <>
      {worn.includes("aura") && (
        <Joint pivot={CENTER} move={SWAY.aura}>
          <Drawing box={[-glow, -4 - glow, 240 + 2 * glow, 240 + 2 * glow]}>
            <Defs>
              <RadialGradient id="aura" cx="120" cy="116" r={120 + glow} gradientUnits="userSpaceOnUse">
                <Stop offset="0.45" stopColor="#fff0a0" stopOpacity={0.75 + grade * 0.08} />
                <Stop offset="0.8" stopColor="#ffc94d" stopOpacity="0.28" />
                <Stop offset="1" stopColor="#ffc94d" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="120" cy="116" r={120 + glow} fill="url(#aura)" />
          </Drawing>
        </Joint>
      )}
      {worn.includes("guardians") && (
        <Joint pivot={CENTER} move={SWAY.guardians}>
          <Drawing box={[0, -8, 240, 240]}>
            <G fill="#ffe27a" stroke="#f0a82e" strokeWidth="1.5" strokeLinejoin="round">
              {Array.from({ length: 3 + grade }, (_, i) => (i * 360) / (3 + grade)).map((angle) => (
                <Path key={angle} d={STAR} transform={`rotate(${angle} 120 116) translate(120 6)`} />
              ))}
            </G>
          </Drawing>
        </Joint>
      )}
      {worn.includes("wings") && (
        <>
          <Joint pivot={[104, 140]} move={SWAY.wingLeft}>
            <Drawing box={wingBox(0, [104, 140])}>
              <G transform={grow([104, 140])}>
                <Wing />
              </G>
            </Drawing>
          </Joint>
          <Joint pivot={[136, 140]} move={SWAY.wingRight}>
            <Drawing box={wingBox(132, [136, 140])}>
              <G transform={grow([136, 140])}>
                <G transform="translate(240 0) scale(-1 1)">
                  <Wing />
                </G>
              </G>
            </Drawing>
          </Joint>
        </>
      )}
      {worn.includes("cape") && (
        <Joint pivot={[120, 132]} move={SWAY.cape}>
          <Drawing box={[36, 126, 168, 78]}>
            <Defs>
              <LinearGradient id="cape" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#ff6f87" />
                <Stop offset="1" stopColor="#c92f5c" />
              </LinearGradient>
            </Defs>
            <Path
              d="M98 130C82 150 58 176 42 196c10 8 20 8 28 1 8 8 18 9 26 1 8 8 18 9 24 2 6 7 16 6 24-2 8 8 18 7 26-1 8 7 18 7 28-1-16-20-40-46-56-66z"
              fill="url(#cape)"
              stroke={grade >= 2 ? "#ffd34d" : "#8d1f45"}
              strokeWidth={grade >= 2 ? 4 : 2}
              strokeLinejoin="round"
            />
            <Path d="M94 148c-8 16-16 30-24 46M146 148c8 16 16 30 24 46" fill="none" stroke="#a82850" strokeWidth="2" strokeLinecap="round" />
          </Drawing>
        </Joint>
      )}
    </>
  );
});

function Wing() {
  return (
    <>
      <Defs>
        <LinearGradient id="wing" x1="1" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#a9dcff" />
        </LinearGradient>
      </Defs>
      <Path d={WING} fill="url(#wing)" stroke="#5aa7dc" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  );
}
