import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE } from "../../shared/constants/defaults";
import { branchesOf } from "../creature-system/creatures";
import { chooseBranch, resetBranch } from "./evolutionRules";

const now = new Date(2027, 0, 1);

describe("第二階段進化", () => {
  it("第一次進化兩個都能選，第二次只能沿著自己的屬性", () => {
    expect(branchesOf(1, "starter").map((c) => c.id)).toEqual(["lightning-1", "starlight-1"]);
    expect(branchesOf(2, "lightning-1").map((c) => c.id)).toEqual(["lightning-2"]);
    expect(branchesOf(2, "starlight-1").map((c) => c.id)).toEqual(["starlight-2"]);
  });

  it("雷光獸不能變成星耀獸，可以變成雷霆獸", () => {
    const profile = { ...DEFAULT_PROFILE, currentCreatureId: "lightning-1", evolutionStage: 1 };
    const evolutions = [
      { stage: 1, reachedAt: "", chosenCreatureId: "lightning-1", chosenAt: now.toISOString() },
      { stage: 2, reachedAt: "" },
    ];
    expect(chooseBranch(profile, evolutions, "starlight-2", now)).toBeUndefined();
    expect(chooseBranch(profile, evolutions, "lightning-2", now)?.profile).toMatchObject({
      currentCreatureId: "lightning-2",
      evolutionStage: 2,
    });
  });
});

describe("第三階段進化", () => {
  it("雷霆獸只能變成雷帝獸，星耀獸只能變成星皇獸", () => {
    expect(branchesOf(3, "lightning-2").map((c) => c.id)).toEqual(["lightning-3"]);
    expect(branchesOf(3, "starlight-2").map((c) => c.id)).toEqual(["starlight-3"]);
  });

  it("重新選擇時退回第二階段的樣子", () => {
    const at = now.toISOString();
    const evolutions = ["starlight-1", "starlight-2", "starlight-3"].map((chosenCreatureId, i) => ({
      stage: i + 1,
      reachedAt: at,
      chosenCreatureId,
      chosenAt: at,
    }));
    const profile = { ...DEFAULT_PROFILE, currentCreatureId: "starlight-3", evolutionStage: 3 };
    expect(resetBranch(profile, evolutions)?.profile).toMatchObject({ currentCreatureId: "starlight-2", evolutionStage: 2 });
  });
});
