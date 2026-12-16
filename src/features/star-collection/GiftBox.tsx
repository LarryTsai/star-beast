interface Props {
  /** 0 為最小；數字越大禮物越大 */
  rank: number;
  state: "waiting" | "ready" | "given";
}

const RIBBONS = ["#ff8fb4", "#7fd0ff", "#a6e07a", "#c9a7ff", "#ffb35c"];

export function GiftBox({ rank, state }: Props) {
  const ribbon = RIBBONS[rank % RIBBONS.length];
  return (
    <svg
      className={`gift-box ${state}`}
      viewBox="0 0 100 100"
      width={44 + Math.min(rank, 5) * 14}
      aria-hidden="true"
    >
      <path d="M50 34C34 4 10 14 22 28c6 6 18 6 28 6zM50 34C66 4 90 14 78 28c-6 6-18 6-28 6z" fill={ribbon} />
      <rect x="12" y="46" width="76" height="46" rx="6" fill="#fff3cf" />
      <rect x="6" y="32" width="88" height="18" rx="5" fill="#ffe08a" />
      <path d="M42 32h16v60H42z" fill={ribbon} />
      {state === "given" && (
        <>
          <circle cx="78" cy="76" r="18" fill="#3fae5a" />
          <path d="m69 76 7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
