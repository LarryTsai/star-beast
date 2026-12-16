import type { ReactNode } from "react";

const INK = "#3b3f74";

/** 玩具圖，100×100，底部貼齊地面 */
const DRAWINGS: Record<string, ReactNode> = {
  ball: (
    <>
      <circle cx="50" cy="54" r="44" fill="#ff7f9d" />
      <path d="M50 10a44 44 0 0 1 38 22C72 40 60 40 50 10zM8 66c18-12 40-6 46 31A44 44 0 0 1 8 66z" fill="#ffe27a" />
      <path d="M94 52c-20-4-34 8-30 43a44 44 0 0 0 30-43z" fill="#7fd0ff" />
    </>
  ),
  balloon: (
    <>
      <path d="M50 66q-8 14 0 32" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="M50 4c20 0 32 14 32 31 0 18-18 33-32 33S18 53 18 35C18 18 30 4 50 4z" fill="#ff8fb4" />
      <path d="m50 66-6 8h12z" fill="#ff8fb4" />
      <path d="M32 22q5-8 12-9" fill="none" stroke="#fff" strokeWidth="5" opacity="0.8" />
    </>
  ),
  blocks: (
    <>
      <rect x="4" y="54" width="44" height="44" rx="6" fill="#7fd0ff" />
      <rect x="52" y="54" width="44" height="44" rx="6" fill="#ffcf5a" />
      <rect x="28" y="9" width="44" height="44" rx="6" fill="#ff8fb4" />
      <g fill="#fff" fontSize="30" fontWeight="800" textAnchor="middle">
        <text x="26" y="87">1</text>
        <text x="74" y="87">2</text>
        <text x="50" y="42">3</text>
      </g>
    </>
  ),
  teddy: (
    <>
      <g fill="#c98a4f">
        <circle cx="24" cy="18" r="13" />
        <circle cx="76" cy="18" r="13" />
        <ellipse cx="18" cy="66" rx="12" ry="16" />
        <ellipse cx="82" cy="66" rx="12" ry="16" />
        <ellipse cx="50" cy="72" rx="30" ry="26" />
        <circle cx="50" cy="32" r="28" />
        <ellipse cx="30" cy="91" rx="14" ry="9" />
        <ellipse cx="70" cy="91" rx="14" ry="9" />
      </g>
      <ellipse cx="50" cy="75" rx="17" ry="16" fill="#f3d3a4" />
      <ellipse cx="50" cy="41" rx="13" ry="10" fill="#f3d3a4" />
      <circle cx="39" cy="28" r="3.6" fill={INK} />
      <circle cx="61" cy="28" r="3.6" fill={INK} />
      <path d="M45 37h10l-5 5zM44 45q6 5 12 0" fill={INK} />
    </>
  ),
  car: (
    <>
      <path d="M22 60c2-20 10-28 28-28s24 10 30 28z" fill="#a9e1ff" stroke="#e2574c" strokeWidth="6" />
      <rect x="3" y="56" width="94" height="28" rx="13" fill="#ff6f61" />
      <path d="M50 34v24" stroke="#e2574c" strokeWidth="5" />
      <circle cx="90" cy="66" r="5" fill="#ffe27a" />
      {[26, 74].map((x) => (
        <g key={x}>
          <circle cx={x} cy="84" r="14" fill={INK} />
          <circle cx={x} cy="84" r="6" fill="#fff" />
        </g>
      ))}
    </>
  ),
  robot: (
    <>
      <path d="M50 14V4" stroke="#8fa3c8" strokeWidth="4" />
      <circle cx="50" cy="5" r="5" fill="#ff8fb4" />
      <rect x="22" y="13" width="56" height="36" rx="10" fill="#9fb8e6" />
      <rect x="30" y="21" width="40" height="19" rx="7" fill={INK} />
      <circle cx="41" cy="30" r="5" fill="#8dffcf" />
      <circle cx="59" cy="30" r="5" fill="#8dffcf" />
      <rect x="26" y="52" width="48" height="32" rx="8" fill="#b9ccf0" />
      <path d="m50 57 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffcf5a" />
      <path d="M20 56v18M80 56v18" stroke="#8fa3c8" strokeWidth="9" strokeLinecap="round" />
      <path d="M38 84v12M62 84v12" stroke="#8fa3c8" strokeWidth="11" strokeLinecap="round" />
    </>
  ),
  train: (
    <>
      <rect x="4" y="34" width="38" height="50" rx="6" fill="#5fb7f0" />
      <rect x="12" y="42" width="22" height="17" rx="4" fill="#fff6d8" />
      <rect x="1" y="27" width="44" height="10" rx="5" fill="#ff6f61" />
      <rect x="38" y="52" width="56" height="32" rx="14" fill="#6fcf7c" />
      <path d="M70 54V36h14v18z" fill="#ff6f61" />
      <circle cx="77" cy="24" r="8" fill="#fff" opacity="0.9" />
      <circle cx="89" cy="13" r="6" fill="#fff" opacity="0.7" />
      {[20, 52, 80].map((x) => (
        <g key={x}>
          <circle cx={x} cy="86" r="12" fill={INK} />
          <circle cx={x} cy="86" r="5" fill="#ffcf5a" />
        </g>
      ))}
    </>
  ),
  piano: (
    <>
      <path d="M8 30Q8 14 26 14h48q18 0 18 16v30H8z" fill="#ff9fbe" />
      <path d="M14 78v20M86 78v20" stroke="#d96a92" strokeWidth="9" strokeLinecap="round" />
      <rect x="3" y="54" width="94" height="28" rx="6" fill="#d96a92" />
      <rect x="9" y="58" width="82" height="20" fill="#fff" />
      <path d="M21 58v20M32 58v20M44 58v20M56 58v20M67 58v20M79 58v20" stroke="#c9cde6" strokeWidth="1.5" />
      <path d="M21 58v11M32 58v11M56 58v11M67 58v11M79 58v11" stroke={INK} strokeWidth="6" />
      <path d="M44 42V26l16-4v16" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="40" cy="42" r="5" fill="#fff" />
      <circle cx="56" cy="38" r="5" fill="#fff" />
    </>
  ),
  tent: (
    <>
      <path d="M50 12 2 98h96z" fill="#ffcf5a" />
      <path d="M50 12 26 55l-10 43h22zM50 12l24 43 10 43H62z" fill="#ff8f5c" />
      <path d="M50 40 34 98h32z" fill="#4a4f8f" />
      <path d="M50 14V1l16 6-16 6" fill="#ff6f91" stroke="#ff6f91" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  rocket: (
    <>
      <path d="M38 80q12 34 24 0z" fill="#ffb03a" />
      <path d="M32 50 14 78l20-4zM68 50l18 28-20-4z" fill="#ff6f61" />
      <path d="M50 0c18 16 24 44 16 80H34C26 44 32 16 50 0z" fill="#f4f6ff" />
      <path d="M50 0c9 8 14 18 17 28H33C36 18 41 8 50 0z" fill="#ff6f61" />
      <circle cx="50" cy="44" r="10" fill="#7fd0ff" stroke="#8fa3c8" strokeWidth="4" />
      <path d="M50 62v18" stroke="#ff6f61" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  slide: (
    <>
      <path d="M16 98V22M36 98V22" stroke="#5fb7f0" strokeWidth="6" strokeLinecap="round" />
      <path d="M16 40h20M16 56h20M16 72h20M16 88h20" stroke="#8fd3ff" strokeWidth="5" />
      <path d="M8 26 26 4l18 22z" fill="#ff8fb4" />
      <path d="M36 36c20 2 24 50 60 52v10C50 98 52 52 36 50z" fill="#ffcf5a" stroke="#f0a82e" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  castle: (
    <>
      <path d="M20 98V46h60v52z" fill="#e4d4ff" />
      <path d="M4 98V38h24v60zM72 98V38h24v60z" fill="#cdb5fb" />
      <path d="M36 46V24h28v22z" fill="#d9c6ff" />
      <path d="M0 40 16 12l16 28zM68 40l16-28 16 28zM32 26 50 0l18 26z" fill="#ff8fb4" />
      <path d="M39 98V78a11 11 0 0 1 22 0v20z" fill="#8a64c9" />
      <g fill="#ffe27a">
        <rect x="11" y="50" width="10" height="14" rx="5" />
        <rect x="79" y="50" width="10" height="14" rx="5" />
        <rect x="45" y="30" width="10" height="12" rx="5" />
      </g>
    </>
  ),
};

export function ToyFigure({ toyId }: { toyId: string }) {
  return (
    <svg className="toy-figure" viewBox="0 0 100 100" aria-hidden="true">
      {DRAWINGS[toyId]}
    </svg>
  );
}
