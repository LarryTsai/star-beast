import type { ReactNode } from "react";
import type { RoomTheme } from "../../shared/types/game";
import "./room.css";

export type Scenery = RoomTheme | "forest" | "sea";

const STAR = "m10 0 2.9 6.3 7 .8-5.2 4.7 1.4 6.9L10 15.3l-6.1 3.4 1.4-6.9L.1 7.1l7-.8z";

/** 牆與地板由 CSS 依 data-scenery 上色；這裡只放裝飾，位置為百分比 */
const DECOR: Record<Scenery, ReactNode> = {
  bedroom: (
    <>
      <Piece left={8} top={14} width={26}>
        <svg viewBox="0 0 100 90">
          <rect x="3" y="3" width="94" height="84" rx="10" fill="#34407f" stroke="#fff" strokeWidth="6" />
          <path d="M66 20a17 17 0 1 0 12 29 15 15 0 0 1-12-29z" fill="#ffe27a" />
          <g fill="#fff">
            <circle cx="24" cy="24" r="2.5" />
            <circle cx="36" cy="58" r="2.5" />
            <circle cx="20" cy="70" r="2" />
          </g>
          <path d="M50 3v84M3 46h94" stroke="#fff" strokeWidth="4" />
        </svg>
      </Piece>
      <Piece left={70} top={16} width={17}>
        <svg viewBox="0 0 100 100">
          <rect x="4" y="4" width="92" height="92" rx="8" fill="#fff6e0" stroke="#d99c62" strokeWidth="8" />
          <path d={STAR} transform="translate(22 22) scale(2.8)" fill="#ffc53d" />
        </svg>
      </Piece>
      <Piece left={20} top={80} width={60}>
        <svg viewBox="0 0 200 60">
          <ellipse cx="100" cy="30" rx="98" ry="28" fill="#ffb3c9" />
          <ellipse cx="100" cy="30" rx="76" ry="20" fill="#ffd3df" />
        </svg>
      </Piece>
    </>
  ),
  garden: (
    <>
      <Piece left={74} top={7} width={16}>
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="#ffd94d" />
        </svg>
      </Piece>
      <Cloud left={10} top={12} width={26} />
      <Cloud left={46} top={22} width={18} />
      <div className="room-fence" />
      <Flower left={6} top={70} color="#ff8fb4" />
      <Flower left={88} top={74} color="#ffcf5a" />
      <Flower left={30} top={66} color="#c9a7ff" />
      <Flower left={70} top={67} color="#ff8f5c" />
    </>
  ),
  space: (
    <>
      <Piece left={68} top={10} width={26}>
        <svg viewBox="0 0 120 90">
          <circle cx="60" cy="45" r="30" fill="#ff9f7a" />
          <path d="M34 38q26 12 52 0M33 54q26 12 54 0" fill="none" stroke="#ffc5a6" strokeWidth="6" />
          <ellipse cx="60" cy="45" rx="56" ry="13" fill="none" stroke="#ffe27a" strokeWidth="6" transform="rotate(-14 60 45)" />
        </svg>
      </Piece>
      <SmallStar left={10} top={10} width={6} />
      <SmallStar left={26} top={26} width={4} />
      <SmallStar left={44} top={9} width={5} />
      <SmallStar left={58} top={30} width={4} />
      <SmallStar left={12} top={42} width={4} />
      <SmallStar left={86} top={44} width={5} />
      <Crater left={12} top={72} width={18} />
      <Crater left={74} top={68} width={14} />
      <Crater left={58} top={86} width={20} />
    </>
  ),
  forest: (
    <>
      <Tree left={-6} width={36} />
      <Tree left={68} width={40} />
      <Standing left={33} width={30}>
        <svg viewBox="0 0 100 105">
          <path d="M16 46h68v58H16z" fill="#c98a4f" />
          <path d="M2 50 50 6l48 44z" fill="#4f9a3c" />
          <path d="M40 104V78a11 11 0 0 1 22 0v26z" fill="#6b4424" />
          <circle cx="50" cy="34" r="8" fill="#ffe27a" />
        </svg>
      </Standing>
      <Flower left={10} top={74} color="#fff" />
      <Flower left={84} top={78} color="#ff8fb4" />
    </>
  ),
  sea: (
    <>
      <Standing left={32} width={34}>
        <svg viewBox="0 0 120 120">
          <path d="M60 6c34 0 56 26 56 60v54H4V66C4 32 26 6 60 6z" fill="#ffb3c9" />
          <path d="M60 8v112M60 10C38 34 30 70 30 120M60 10c22 24 30 60 30 110" fill="none" stroke="#ff8fb4" strokeWidth="5" />
          <path d="M46 120V96a14 14 0 0 1 28 0v24z" fill="#2f7fb0" />
        </svg>
      </Standing>
      <Coral left={4} color="#ff8f7a" />
      <Coral left={80} color="#ffcf5a" />
      <Bubble left={14} top={20} width={6} />
      <Bubble left={22} top={38} width={4} />
      <Bubble left={76} top={14} width={7} />
      <Bubble left={84} top={34} width={4} />
      <Bubble left={68} top={44} width={3} />
    </>
  ),
};

export function RoomBackdrop({ scenery }: { scenery: Scenery }) {
  return (
    <div className="room-backdrop" data-scenery={scenery} aria-hidden="true">
      {DECOR[scenery]}
    </div>
  );
}

interface Place {
  left: number;
  top: number;
  width: number;
}

function Piece({ left, top, width, children }: Place & { children: ReactNode }) {
  return (
    <div className="room-decor" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}>
      {children}
    </div>
  );
}

/** 底部貼齊牆腳，房間變高變寬都不會浮起來 */
function Standing({ left, width, children }: Omit<Place, "top"> & { children: ReactNode }) {
  return (
    <div className="room-decor standing" style={{ left: `${left}%`, width: `${width}%` }}>
      {children}
    </div>
  );
}

function Cloud(place: Place) {
  return (
    <Piece {...place}>
      <svg viewBox="0 0 100 50">
        <path d="M22 46a18 18 0 0 1 2-36 24 24 0 0 1 44 4 16 16 0 0 1 10 32z" fill="#fff" />
      </svg>
    </Piece>
  );
}

function SmallStar(place: Place) {
  return (
    <Piece {...place}>
      <svg viewBox="0 0 20 20">
        <path d={STAR} fill="#ffe27a" />
      </svg>
    </Piece>
  );
}

function Bubble(place: Place) {
  return (
    <Piece {...place}>
      <svg viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="9" fill="#fff" opacity="0.35" />
        <circle cx="7" cy="7" r="2.5" fill="#fff" />
      </svg>
    </Piece>
  );
}

function Flower({ left, top, color }: { left: number; top: number; color: string }) {
  return (
    <Piece left={left} top={top} width={6}>
      <svg viewBox="0 0 40 60">
        <path d="M20 22v38" stroke="#3f8f3a" strokeWidth="4" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle key={angle} cx="20" cy="9" r="8" fill={color} transform={`rotate(${angle} 20 20)`} />
        ))}
        <circle cx="20" cy="20" r="6" fill="#ffb03a" />
      </svg>
    </Piece>
  );
}

function Crater(place: Place) {
  return (
    <Piece {...place}>
      <svg viewBox="0 0 100 30">
        <ellipse cx="50" cy="15" rx="48" ry="13" fill="#8f8cc0" />
      </svg>
    </Piece>
  );
}

function Tree({ left, width }: { left: number; width: number }) {
  return (
    <Standing left={left} width={width}>
      <svg viewBox="0 0 100 150">
        <path d="M42 70h16l4 78H38z" fill="#8a5a34" />
        <circle cx="50" cy="38" r="34" fill="#5fae4a" />
        <circle cx="24" cy="60" r="24" fill="#4f9a3c" />
        <circle cx="76" cy="60" r="24" fill="#6fbf57" />
      </svg>
    </Standing>
  );
}

function Coral({ left, color }: { left: number; color: string }) {
  return (
    <Standing left={left} width={16}>
      <svg viewBox="0 0 60 90">
        <path
          d="M30 90V34M30 62Q10 58 10 34M30 54q20-4 20-30M30 34V12"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
        />
      </svg>
    </Standing>
  );
}
