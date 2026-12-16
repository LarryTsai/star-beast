import { useState } from "react";
import { ParentGate } from "../../components/ParentGate";

interface Props {
  stars: number;
  onConfirm(amount: number): void;
  onCancel(): void;
}

export function SubtractDialog({ stars, onConfirm, onCancel }: Props) {
  const [count, setCount] = useState(1);
  const actual = Math.min(count, stars);

  return (
    <ParentGate
      title="請家長確認減少星星"
      confirmLabel={`減少 ${actual} 顆`}
      onCancel={onCancel}
      onPass={() => onConfirm(-count)}
    >
      <div className="choices" role="group" aria-label="減少幾顆">
        {[1, 2].map((n) => (
          <button
            key={n}
            type="button"
            className="button"
            aria-pressed={count === n}
            onClick={() => setCount(n)}
          >
            −{n}
          </button>
        ))}
      </div>
      <p>
        現在 {stars} 顆，減少後剩 {stars - actual} 顆。
      </p>
    </ParentGate>
  );
}
