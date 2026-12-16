import { pendingEvolution } from "../features/evolution-system/evolutionRules";
import { nextMilestone } from "../features/star-system/starRules";
import type { GameSnapshot } from "../storage/repositories/gameRepository";

interface Props {
  snapshot: GameSnapshot;
  onEvolve(): void;
}

export function EvolutionProgress({ snapshot, onEvolve }: Props) {
  const next = nextMilestone(snapshot);

  if (pendingEvolution(snapshot.evolutions)) {
    return (
      <button className="button evolve-button" onClick={onEvolve}>
        我要進化！
      </button>
    );
  }
  if (!next) return <p className="evolution-note">{snapshot.stars} 顆星星，更多進化敬請期待</p>;

  const left = Math.max(0, next.threshold - snapshot.stars);
  return (
    <div className="evolution">
      <label htmlFor="evolution-bar">再 {left} 顆星星就能進化</label>
      <progress
        id="evolution-bar"
        max={next.threshold}
        value={Math.min(snapshot.stars, next.threshold)}
      />
    </div>
  );
}
