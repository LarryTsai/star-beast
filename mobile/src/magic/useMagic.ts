import { useEffect, useState } from "react";
import type { Spell } from "@game/features/creature-system/spells";
import type { CreatureAttribute } from "@game/shared/types/game";

const SHOW_MS = 4500;
const DISGUISE_MS = 8000;
const LOOKS: (CreatureAttribute | undefined)[] = [undefined, "LIGHTNING", "STAR", "FOREST", "WATER"];

export interface MagicShowing {
  spell: Spell;
  run: number;
}

/** 咒語的特效；變身只是暫時的樣子，不會改到真正的進化 */
export function useMagic(attribute?: CreatureAttribute) {
  const [showing, setShowing] = useState<MagicShowing>();
  const [disguise, setDisguise] = useState<{ attribute?: CreatureAttribute }>();

  useEffect(() => {
    if (!showing) return;
    const timer = setTimeout(() => setShowing(undefined), SHOW_MS);
    return () => clearTimeout(timer);
  }, [showing]);
  useEffect(() => {
    if (!disguise) return;
    const timer = setTimeout(() => setDisguise(undefined), DISGUISE_MS);
    return () => clearTimeout(timer);
  }, [disguise]);

  const look = disguise ? disguise.attribute : attribute;
  return {
    showing,
    /** 現在看起來的型態 */
    look,
    begin(spell: Spell) {
      setShowing((before) => ({ spell, run: (before?.run ?? 0) + 1 }));
      if (spell.id !== "transform") return;
      const others = LOOKS.filter((other) => other !== look);
      setDisguise({ attribute: others[Math.floor(Math.random() * others.length)] });
    },
  };
}
