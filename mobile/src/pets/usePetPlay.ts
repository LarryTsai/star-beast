import { useEffect, useRef, useState } from "react";
import { pickLine, type Line } from "@game/engine/dialogue-engine/lines";
import { eatLine, favoriteOf, foodChoices, PET_GAMES, refuseLine, type Food, type PetGameId } from "@game/features/pets/petPlay";
import { petById } from "@game/features/pets/pets";
import type { ActionId } from "@game/features/creature-system/actions";
import type { PetRecord } from "@game/shared/types/game";

export type PetAct = "pat" | "eat" | "refuse" | PetGameId;

/** 每個動作演多久 */
export const ACT_MS: Record<PetAct, number> = { pat: 1000, eat: 2400, refuse: 1400, jump: 2400, spin: 2400, race: 2800 };
/** 這麼久沒人理，就把選單收起來 */
const LEAVE_MS = 15_000;

/** 正在和哪隻小寵物玩 */
export interface PetPlay {
  record: PetRecord;
  foods: Food[];
  /** 牠說過不用的 */
  refused: Food[];
  /** 已經吃到最愛的，不再問要吃什麼 */
  fed: boolean;
  act?: PetAct;
  /** 正在餵的東西 */
  food?: Food;
  run: number;
}

/** 摸摸、餵東西、一起玩；沒有肚子餓或不開心，孩子想玩才玩 */
export function usePetPlay(onTalk: (line: Line, join?: ActionId) => void) {
  const [playing, setPlaying] = useState<PetPlay>();
  const pats = useRef(new Map<number, number>());
  const games = useRef(0);
  const run = playing?.run;
  const act = playing?.act;

  useEffect(() => {
    if (run === undefined) return;
    const timer = act
      ? setTimeout(() => setPlaying((now) => now && { ...now, act: undefined, food: undefined }), ACT_MS[act])
      : setTimeout(() => setPlaying(undefined), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [run, act]);

  function start(next: PetPlay, doing: PetAct, food?: Food) {
    setPlaying({ ...next, act: doing, food, run: (playing?.run ?? 0) + 1 });
  }

  return {
    playing,
    /** 摸摸牠，同時打開選單；第一次先教牠的英文名字 */
    pat(record: PetRecord) {
      if (playing?.act === "eat") return;
      const times = pats.current.get(record.egg) ?? 0;
      pats.current.set(record.egg, times + 1);
      const pet = petById(record.petId);
      onTalk(times === 0 && pet ? { id: `pet-${pet.id}`, text: pet.name } : pickLine(times % 3 === 2 ? "petHello" : "petPat"));
      const same = playing?.record.egg === record.egg && !playing.fed;
      start(same ? playing : { record, foods: foodChoices(record.petId), refused: [], fed: false, run: 0 }, "pat");
    },
    feed(food: Food) {
      if (!playing || playing.act === "eat") return;
      if (food === favoriteOf(playing.record.petId)) {
        onTalk(eatLine(food));
        start({ ...playing, fed: true }, "eat", food);
      } else {
        onTalk(refuseLine(food));
        start({ ...playing, refused: [...playing.refused, food] }, "refuse", food);
      }
    },
    /** 三種遊戲輪流玩，小星獸也一起 */
    play() {
      if (!playing || playing.act === "eat") return;
      const game = PET_GAMES[games.current++ % PET_GAMES.length]!;
      onTalk(game.line, game.action);
      start(playing, game.id);
    },
    close() {
      setPlaying(undefined);
    },
  };
}
