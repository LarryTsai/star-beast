import { ACTIONS, type ActionId } from "@game/features/creature-system/actions";
import { motion, type Motion, type Pose } from "../motion";

/** 精靈身上可以各自活動的部位 */
export type Joint = "whole" | "head" | "armLeft" | "armRight" | "earLeft" | "earRight" | "tail" | "prop";
export type Moves = Partial<Record<Joint, Motion>>;

const length = (action: ActionId) => {
  const spec = ACTIONS[action];
  return "durationMs" in spec ? spec.durationMs : 1000;
};

/** 在動作的總長度內重複 times 次 */
const during = (action: ActionId, poses: Record<number, Pose>, times = 1, curve?: "linear" | "ease-out") =>
  motion(poses, { ms: length(action) / times, times, ...(curve ? { curve } : {}) });

const hop = { 40: { y: -20, scaleX: 0.97, scaleY: 1.04 }, 85: { scaleX: 1.05, scaleY: 0.94 } };

/** 整隻精靈的動作，兩種角色圖共用 */
const WHOLE: Partial<Record<ActionId, Motion>> = {
  // 舞台負責左右移動；這裡只做每一步的小彈跳，左右輕輕晃
  walk: during("walk", { 0: { rotate: -2 }, 50: { y: -9, rotate: 2, scaleY: 1.02 }, 100: { rotate: -2 } }, 6),
  stretch: during("stretch", {
    20: { scaleX: 1.08, scaleY: 0.88 },
    50: { scaleX: 0.9, scaleY: 1.14 },
    75: { scaleX: 0.9, scaleY: 1.14 },
  }),
  yawn: during("yawn", {
    40: { rotate: -4, scaleX: 0.97, scaleY: 1.06 },
    70: { rotate: -4, scaleX: 0.97, scaleY: 1.06 },
  }),
  sit: during("sit", { 15: { scaleX: 1.1, scaleY: 0.84 }, 85: { scaleX: 1.1, scaleY: 0.84 } }),
  smallHop: during("smallHop", hop, 2, "ease-out"),
  nap: during("nap", { 12: { scaleX: 1.12, scaleY: 0.8 }, 92: { scaleX: 1.12, scaleY: 0.8 } }),
  chaseTail: during("chaseTail", { 25: { scaleX: 0.15 }, 50: { scaleX: -1 }, 75: { scaleX: 0.15 } }, 4, "linear"),
  sneeze: during("sneeze", {
    30: { rotate: -9, scaleX: 0.97, scaleY: 1.06 },
    40: { rotate: 12, scaleX: 1.08, scaleY: 0.86 },
    55: { y: -34, scaleX: 0.94, scaleY: 1.08 },
    70: { scaleX: 1.1, scaleY: 0.88 },
  }),
  tumble: during("tumble", {
    20: { y: -40, rotate: 6 },
    38: { y: -6, rotate: 26 },
    50: { rotate: 14, scaleX: 1.14, scaleY: 0.78 },
    80: { rotate: 14, scaleX: 1.14, scaleY: 0.78 },
    90: { rotate: -4 },
  }),
  dance: during(
    "dance",
    { 25: { x: -16, rotate: -9 }, 50: { scaleX: 1.05, scaleY: 0.92 }, 75: { x: 16, rotate: 9 } },
    4,
  ),
  chaseStar: during("chaseStar", {
    15: {},
    45: { x: 34, y: -16, rotate: 9 },
    70: { x: -32, y: -16, rotate: -9 },
    90: { x: 18, y: -6, rotate: 5 },
  }),
  zap: during("zap", {
    12: { scaleX: 1.1, scaleY: 0.86 },
    30: { x: 44, rotate: 8 },
    50: { x: -44, rotate: -8 },
    70: { x: 44, rotate: 8 },
    88: { scaleX: 1.06, scaleY: 0.92 },
  }),
  glow: during("glow", { 25: { y: -26 }, 50: { y: -20, rotate: 3 }, 75: { y: -28, rotate: -3 } }),
  headPat: during("headPat", { 50: { rotate: 4, scaleX: 1.06, scaleY: 0.92 } }, 2),
  bodyTickle: during("bodyTickle", { 25: { rotate: -8 }, 75: { rotate: 8 } }, 5),
  feetJump: during(
    "feetJump",
    {
      15: { scaleX: 1.1, scaleY: 0.84 },
      50: { y: -52, scaleX: 0.94, scaleY: 1.08 },
      85: { scaleX: 1.08, scaleY: 0.9 },
    },
    1,
    "ease-out",
  ),
  tailSurprise: during("tailSurprise", {
    15: { y: -30, scaleX: 0.92, scaleY: 1.1 },
    30: { x: -10, rotate: -5 },
    60: { x: -10, rotate: -5 },
  }),
  hug: during("hug", { 25: { scale: 1.1 }, 80: { scale: 1.1 } }),
  celebrate: during("celebrate", hop, 3, "ease-out"),
  ponder: during("ponder", {
    25: { rotate: -6, scaleX: 1.02, scaleY: 0.95 },
    60: { rotate: -6, scaleX: 1.02, scaleY: 0.95 },
    85: { rotate: 2 },
  }),
  evolve: motion({ 25: { x: -2 }, 75: { x: 2 } }, { ms: 160, curve: "linear", times: "infinite" }),
};

/** 動作道具：星星、閃電、睡覺的 z */
const PROPS: Partial<Record<ActionId, Motion>> = {
  watchStar: motion(
    {
      0: { x: -110, rotate: 0, opacity: 0 },
      12: { x: -84, rotate: 29 },
      88: { x: 84, rotate: 211 },
      100: { x: 110, rotate: 240, opacity: 0 },
    },
    { ms: length("watchStar"), curve: "linear", stay: true },
  ),
  chaseStar: motion(
    {
      0: { x: -70, opacity: 0 },
      10: { x: -30 },
      35: { x: 70 },
      60: { x: -60, y: 20 },
      85: { x: 40, y: 10, rotate: 180 },
      100: { x: 60, y: -30, rotate: 180, opacity: 0 },
    },
    { ms: length("chaseStar"), stay: true },
  ),
  zap: motion({ 50: { opacity: 0.15 } }, { ms: 300, times: "infinite", curve: "linear" }),
  glow: motion({ 50: { opacity: 0.15 } }, { ms: 900, times: "infinite" }),
  nap: motion(
    { 0: { y: 10, opacity: 0 }, 40: {}, 100: { y: -18, opacity: 0 } },
    { ms: 2300, curve: "ease-out", times: "infinite" },
  ),
};

/** 左右手方向相反 */
function bothArms(make: (up: 1 | -1) => Motion): Moves {
  return { armLeft: make(1), armRight: make(-1) };
}

const raise = (action: ActionId, angle: number, times = 1) =>
  bothArms((up) => during(action, { 35: { rotate: up * angle }, 75: { rotate: up * angle } }, times));

const wag = (angle: number, ms: number) =>
  motion({ 50: { rotate: angle } }, { ms, times: "infinite" });

/** 分層圖角色；接縫限制：耳朵約 ±5 度，手臂往上約 20 度、往下約 12 度 */
const LAYERED: Partial<Record<ActionId, Moves>> = {
  stretch: raise("stretch", 20),
  yawn: raise("yawn", 20),
  // 走路時兩手前後擺，往上不超過接縫限制
  walk: {
    armLeft: during("walk", { 25: { rotate: 12 }, 75: { rotate: -10 } }, 3),
    armRight: during("walk", { 25: { rotate: 10 }, 75: { rotate: -12 } }, 3),
    tail: wag(-8, 500),
  },
  celebrate: { ...raise("celebrate", 20, 4), tail: wag(-9, 300) },
  dance: {
    armLeft: during("dance", { 50: { rotate: 20 } }, 8),
    armRight: during("dance", { 0: { rotate: -20 }, 50: {}, 100: { rotate: -20 } }, 8),
  },
  zap: raise("zap", 20, 8),
  chaseStar: raise("chaseStar", 20, 8),
  bodyTickle: {
    ...bothArms((up) => during("bodyTickle", { 35: { rotate: up * -10 }, 70: { rotate: up * 6 } }, 5)),
    tail: wag(-9, 300),
  },
  feetJump: raise("feetJump", 20),
  smallHop: raise("smallHop", 20),
  glow: raise("glow", 20),
  hug: {
    ...raise("hug", -11),
    head: during("hug", { 15: { rotate: -5 }, 85: { rotate: -5 } }),
  },
  lookAround: {
    head: during("lookAround", {
      15: { x: -4, rotate: -5 },
      40: { x: -4, rotate: -5 },
      60: { x: 4, rotate: 5 },
      85: { x: 4, rotate: 5 },
    }),
  },
  watchStar: { head: during("watchStar", { 12: { rotate: -6 }, 88: { rotate: 6 } }, 1, "linear") },
  headPat: {
    head: during("headPat", { 20: { rotate: 4 }, 40: { rotate: -4 }, 60: { rotate: 4 }, 80: { rotate: -4 } }),
    earLeft: during("headPat", { 20: { rotate: -5 }, 80: { rotate: -5 } }),
    earRight: during("headPat", { 20: { rotate: 5 }, 80: { rotate: 5 } }),
  },
  ponder: { head: during("ponder", { 15: { rotate: -5 }, 85: { rotate: -5 } }) },
  nap: {
    head: during("nap", { 15: { y: 2.4, rotate: 5 }, 50: { y: 3.3, rotate: 6 }, 90: { y: 2.4, rotate: 5 } }),
    earLeft: during("nap", { 20: { rotate: -5 }, 80: { rotate: -5 } }),
    earRight: during("nap", { 20: { rotate: 5 }, 80: { rotate: 5 } }),
  },
  sneeze: {
    head: during("sneeze", { 30: { y: -1.5, rotate: -5 }, 40: { y: 2.4, rotate: 4 }, 55: {} }),
  },
  chaseTail: { tail: wag(-9, 300) },
  tailSurprise: { tail: during("tailSurprise", { 25: { rotate: -10 }, 60: { rotate: 5 } }, 3) },
};

const overhead = (action: ActionId, times = 1) =>
  bothArms((up) =>
    during(action, { 40: { rotate: up * 180, y: -4 }, 70: { rotate: up * 180, y: -4 } }, times),
  );

/** 暫代圖角色：手臂是獨立的橢圓，可以完全舉高 */
const PLACEHOLDER: Partial<Record<ActionId, Moves>> = {
  stretch: overhead("stretch"),
  yawn: { armRight: overhead("yawn").armRight! },
  dance: overhead("dance", 8),
  celebrate: overhead("celebrate", 3),
  hug: bothArms((up) => during("hug", { 25: { rotate: up * -75 }, 80: { rotate: up * -75 } })),
  // head 在暫代圖是臉
  lookAround: {
    head: during("lookAround", { 15: { x: -16 }, 40: { x: -16 }, 60: { x: 16 }, 85: { x: 16 } }),
  },
  watchStar: { head: during("watchStar", { 12: { x: -14, y: -8 }, 88: { x: 14, y: -8 } }, 1, "linear") },
  headPat: {
    earLeft: during("headPat", { 20: { scaleY: 0.75 }, 80: { scaleY: 0.75 } }),
    earRight: during("headPat", { 20: { scaleY: 0.75 }, 80: { scaleY: 0.75 } }),
  },
  chaseTail: { tail: wag(-14, 250) },
  tailSurprise: { tail: wag(-14, 200) },
};

const combine = (parts: Partial<Record<ActionId, Moves>>) =>
  Object.fromEntries(
    (Object.keys(ACTIONS) as ActionId[]).map((id) => [
      id,
      { ...parts[id], whole: WHOLE[id], prop: PROPS[id] },
    ]),
  ) as Record<ActionId, Moves>;

export const LAYERED_MOVES = combine(LAYERED);
export const PLACEHOLDER_MOVES = combine(PLACEHOLDER);

const endless = { times: "infinite", alternate: true } as const;

/** 持續的輕微擺動，和動作疊加，互不打斷 */
export const SWAY = {
  breath: motion({ 100: { scaleX: 1.012, scaleY: 0.982 } }, { ms: 1500, ...endless }),
  head: motion({ 0: { rotate: -0.8 }, 100: { y: 0.9, rotate: 0.8 } }, { ms: 1900, ...endless }),
  tail: motion({ 0: { rotate: -4 }, 100: { rotate: 5 } }, { ms: 1100, ...endless }),
  tailStar: motion({ 0: { rotate: -4 }, 100: { rotate: 5 } }, { ms: 900, ...endless }),
  earLeft: motion(
    { 90: {}, 92: { rotate: 4 }, 94: { rotate: -3 }, 97: { rotate: 3 } },
    { ms: 5300, times: "infinite" },
  ),
  earRight: motion(
    { 90: {}, 92: { rotate: 4 }, 94: { rotate: -3 }, 97: { rotate: 3 } },
    { ms: 7100, times: "infinite", delayMs: 1700 },
  ),
  glow: motion({ 0: { opacity: 0.25 }, 100: { opacity: 0.75 } }, { ms: 1400, ...endless }),
  blink: motion(
    { 0: { opacity: 0 }, 95.9: { opacity: 0 }, 96: {}, 99: {}, 99.1: { opacity: 0 }, 100: { opacity: 0 } },
    { ms: 4100, times: "infinite", curve: "linear" },
  ),
  torso: motion({ 50: { scaleX: 1.02, scaleY: 0.97 } }, { ms: 3000, times: "infinite" }),
  wagTail: motion({ 50: { rotate: -14 } }, { ms: 2400, times: "infinite" }),
  eyes: motion({ 94: {}, 97: { scaleY: 0.1 } }, { ms: 4500, times: "infinite" }),
  aura: motion({ 0: { scale: 0.94, opacity: 0.7 }, 100: { scale: 1.04 } }, { ms: 2400, ...endless }),
  guardians: motion({ 0: { rotate: 0 }, 100: { rotate: 360 } }, { ms: 14_000, times: "infinite", curve: "linear" }),
  wingLeft: motion({ 0: { rotate: -4 }, 100: { rotate: 7 } }, { ms: 1800, ...endless }),
  /** 星光獸背上的翅膀，正數往外張 */
  flapLeft: motion({ 0: { rotate: -6 }, 100: { rotate: 6 } }, { ms: 700, ...endless }),
  flapRight: motion({ 0: { rotate: 6 }, 100: { rotate: -6 } }, { ms: 700, ...endless }),
  wingRight: motion({ 0: { rotate: 4 }, 100: { rotate: -7 } }, { ms: 1800, ...endless }),
  cape: motion({ 0: { rotate: -1.5 }, 100: { rotate: 1.5, scaleY: 1.02 } }, { ms: 2100, ...endless }),
};
