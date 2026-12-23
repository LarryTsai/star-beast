import { STARTER_CREATURE_ID } from "../../shared/constants/defaults";
import type { EvolutionRecord, GameProfile } from "../../shared/types/game";
import { branchesOf } from "../creature-system/creatures";

export interface EvolutionChange {
  profile: GameProfile;
  evolution: EvolutionRecord;
}

/** 已達標但孩子還沒選擇的階段 */
export function pendingEvolution(evolutions: EvolutionRecord[]): EvolutionRecord | undefined {
  return evolutions.find((e) => !e.chosenAt);
}

/** 沒有待進化階段，或選了不屬於該階段的型態時為 undefined */
export function chooseBranch(
  profile: GameProfile,
  evolutions: EvolutionRecord[],
  creatureId: string,
  now: Date,
): EvolutionChange | undefined {
  const pending = pendingEvolution(evolutions);
  if (!pending || !branchesOf(pending.stage, profile.currentCreatureId).some((c) => c.id === creatureId)) return undefined;
  return {
    profile: { ...profile, currentCreatureId: creatureId, evolutionStage: pending.stage },
    evolution: { ...pending, chosenCreatureId: creatureId, chosenAt: now.toISOString() },
  };
}

/** 退回最近一次選擇，達標紀錄保留，孩子可以重新選 */
export function resetBranch(
  profile: GameProfile,
  evolutions: EvolutionRecord[],
): EvolutionChange | undefined {
  const latest = evolutions.filter((e) => e.chosenAt).sort((a, b) => b.stage - a.stage)[0];
  if (!latest) return undefined;
  const before = evolutions.find((e) => e.stage === latest.stage - 1);
  return {
    profile: {
      ...profile,
      currentCreatureId: before?.chosenCreatureId ?? STARTER_CREATURE_ID,
      evolutionStage: latest.stage - 1,
    },
    evolution: { stage: latest.stage, reachedAt: latest.reachedAt },
  };
}
