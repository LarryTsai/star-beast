import { describe, expect, it } from "vitest";
import { ACTIONS, AMBIENT_ACTIONS, actionSpec, type ActionId } from "../../features/creature-system/actions";
import { finish, moodOf, pickAmbient, request, RESTING, start, stateOf, type Mood } from "./behavior";

const playing = (action: ActionId) => start(RESTING, action, 0);

describe("優先權", () => {
  it.each<[ActionId, ActionId]>([
    ["nap", "headPat"],
    ["dance", "celebrate"],
    ["headPat", "celebrate"],
    ["headPat", "tailSurprise"],
    ["celebrate", "ponder"],
    ["nap", "visit"],
    ["visit", "celebrate"],
    ["visit", "evolve"],
  ])("%s 可被 %s 打斷", (current, next) => {
    expect(start(playing(current), next, 0).action).toBe(next);
  });

  it.each<[ActionId, ActionId]>([
    ["celebrate", "headPat"],
    ["evolve", "celebrate"],
    ["visit", "headPat"],
    ["celebrate", "visit"],
    ["evolve", "headPat"],
    ["headPat", "dance"],
    ["nap", "yawn"],
  ])("%s 不會被 %s 打斷", (current, next) => {
    const before = playing(current);
    expect(start(before, next, 0)).toBe(before);
  });

  it("重複觸控會重新播放", () => {
    const first = playing("headPat");
    expect(start(first, "headPat", 0).run).toBe(first.run + 1);
  });
});

describe("孩子主動要求的動作", () => {
  it.each<ActionId>(["nap", "walk", "zap", "headPat"])("可以打斷 %s", (current) => {
    const before = playing(current);
    expect(request(before, "zap")).toMatchObject({ action: "zap", run: before.run + 1 });
  });
  it.each<ActionId>(["celebrate", "visit", "evolve"])("不會打斷 %s", (current) => {
    const before = playing(current);
    expect(request(before, "walk")).toBe(before);
  });
});

describe("結束動作", () => {
  it("回到 IDLE", () => {
    const nap = playing("nap");
    expect(stateOf(nap)).toBe("SLEEPING");
    expect(stateOf(finish(nap, nap.run))).toBe("IDLE");
  });

  it("被打斷的舊動作結束時，不影響新動作", () => {
    const nap = playing("nap");
    const petted = start(nap, "headPat", 0);
    expect(finish(petted, nap.run).action).toBe("headPat");
  });
});

describe("自主動作", () => {
  it.each([
    [undefined, "zap", "glow"],
    ["LIGHTNING", "glow"],
    ["STAR", "zap"],
  ] as const)("屬性 %s：能抽的每一種都會出現，冷卻內不重複", (attribute, ...excluded) => {
    let behavior = RESTING;
    const seen = new Map<ActionId, number>();
    for (let now = 0; now < 60 * 60_000; now += 8_000) {
      const id = pickAmbient(behavior, now, attribute);
      if (!id) continue;
      const last = seen.get(id);
      if (last !== undefined) expect(now - last).toBeGreaterThanOrEqual(actionSpec(id).cooldownMs!);
      seen.set(id, now);
      behavior = start(behavior, id, now);
      behavior = finish(behavior, behavior.run);
    }
    const expected = AMBIENT_ACTIONS.filter((id) => !(excluded as readonly ActionId[]).includes(id));
    expect([...seen.keys()].sort()).toEqual(expected.sort());
  });

  it("全部冷卻中時不播放", () => {
    const playedAt = Object.fromEntries(AMBIENT_ACTIONS.map((id) => [id, 0]));
    expect(pickAmbient({ run: 0, playedAt }, 1000)).toBeUndefined();
  });

  it("符合 MVP 數量：待機至少 5 種、搞笑 5 種", () => {
    const funny: ActionId[] = ["chaseTail", "sneeze", "tumble", "dance", "chaseStar"];
    expect(funny.every((id) => id in ACTIONS)).toBe(true);
    expect(AMBIENT_ACTIONS.length - funny.length).toBeGreaterThanOrEqual(5);
  });
});

describe("心情", () => {
  it("剛拿到星星很興奮，很久沒人理會想睡，其他時候平靜", () => {
    expect(moodOf(5_000, 10_000)).toBe("excited");
    expect(moodOf(200_000, 10_000)).toBe("excited");
    expect(moodOf(200_000, Infinity)).toBe("sleepy");
    expect(moodOf(30_000, 60_000)).toBe("calm");
  });

  /** 各從休息狀態抽很多次，數某個動作出現的比例 */
  const share = (mood: Mood, id: ActionId) => {
    let hits = 0;
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 4000; i += 1) if (pickAmbient(RESTING, 0, undefined, random, mood) === id) hits += 1;
    return hits / 4000;
  };

  it("興奮時不睡午覺，跳舞比平常多", () => {
    expect(share("excited", "nap")).toBe(0);
    expect(share("excited", "dance")).toBeGreaterThan(share("calm", "dance") * 2);
  });

  it("想睡時比較常睡午覺，比較少走動", () => {
    expect(share("sleepy", "nap")).toBeGreaterThan(share("calm", "nap") * 2);
    expect(share("sleepy", "walk")).toBeLessThan(share("calm", "walk"));
  });

  it("平常最常走來走去", () => {
    const most = AMBIENT_ACTIONS.map((id) => [id, share("calm", id)] as const).sort((a, b) => b[1] - a[1])[0];
    expect(most?.[0]).toBe("walk");
  });
});
