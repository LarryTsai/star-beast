import { useId } from "react";
import type { GearId } from "../features/creature-system/power";
import "./creature-gear.css";

const STAR = "M0-11 3.2-3.8 11-3 5.2 2.2 6.8 10 0 6-6.8 10-5.2 2.2-11-3-3.2-3.8z";

/** 座標與角色相同（240×220），畫在身體後面並跟著整體動作移動 */
export function CreatureGear({ worn }: { worn: readonly GearId[] }) {
  const id = useId();
  const has = (gear: GearId) => worn.includes(gear);
  return (
    <g className="gear">
      {has("aura") && (
        <g className="gear-aura">
          <radialGradient id={`${id}aura`}>
            <stop offset="0.45" stopColor="#fff0a0" stopOpacity="0.75" />
            <stop offset="0.8" stopColor="#ffc94d" stopOpacity="0.28" />
            <stop offset="1" stopColor="#ffc94d" stopOpacity="0" />
          </radialGradient>
          <circle cx="120" cy="116" r="120" fill={`url(#${id}aura)`} />
        </g>
      )}
      {has("guardians") && (
        <g className="gear-guardians" fill="#ffe27a" stroke="#f0a82e" strokeWidth="1.5" strokeLinejoin="round">
          {[0, 120, 240].map((angle) => (
            <path key={angle} d={STAR} transform={`rotate(${angle} 120 116) translate(120 6)`} />
          ))}
        </g>
      )}
      {has("wings") && (
        <>
          <linearGradient id={`${id}wing`} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#a9dcff" />
          </linearGradient>
          <Wing className="gear-wing left" fill={`url(#${id}wing)`} />
          <g transform="translate(240 0) scale(-1 1)">
            <Wing className="gear-wing right" fill={`url(#${id}wing)`} />
          </g>
        </>
      )}
      {has("cape") && (
        <g className="gear-cape">
          <linearGradient id={`${id}cape`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff6f87" />
            <stop offset="1" stopColor="#c92f5c" />
          </linearGradient>
          <path
            d="M98 130C82 150 58 176 42 196c10 8 20 8 28 1 8 8 18 9 26 1 8 8 18 9 24 2 6 7 16 6 24-2 8 8 18 7 26-1 8 7 18 7 28-1-16-20-40-46-56-66z"
            fill={`url(#${id}cape)`}
            stroke="#8d1f45"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M94 148c-8 16-16 30-24 46M146 148c8 16 16 30 24 46" fill="none" stroke="#a82850" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function Wing({ className, fill }: { className: string; fill: string }) {
  return (
    <path
      className={className}
      d="M104 150C70 156 46 148 36 134c8 1 14 0 18-3-18-2-34-12-40-28 8 4 16 5 22 3C18 96 4 80 2 56c30 10 78 34 102 72z"
      fill={fill}
      stroke="#5aa7dc"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  );
}
