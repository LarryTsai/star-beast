import { describe, expect, it } from "vitest";
import { ALL_LINES } from "../../engine/dialogue-engine/lines";
import { drawVisit, VISIT_EVENTS, VISIT_GAP_MS, type VisitLog } from "./visits";

const quiet: VisitLog = { lastInteractionAt: 0, lastVisitAt: 0, playedAt: {} };
const always = () => 0;

describe("訪客何時出現", () => {
  it("剛操作過、剛有訪客或沒抽中時都不出現", () => {
    const now = VISIT_GAP_MS;
    expect(drawVisit({ ...quiet, lastInteractionAt: now - 1000 }, now, always)).toBeUndefined();
    expect(drawVisit({ ...quiet, lastVisitAt: now - 1000 }, now, always)).toBeUndefined();
    expect(drawVisit(quiet, now, () => 0.99)).toBeUndefined();
    expect(drawVisit(quiet, now, always)).toBeDefined();
  });

  it("長時間下來每種事件都會發生，同一事件遵守冷卻", () => {
    const log = { ...quiet, playedAt: {} as Record<string, number> };
    for (let now = 0; now < 5 * 60 * 60_000; now += 5000) {
      const visit = drawVisit(log, now);
      if (!visit) continue;
      const { id, cooldownMs } = visit.event;
      const last = log.playedAt[id];
      if (last !== undefined) expect(now - last).toBeGreaterThanOrEqual(cooldownMs);
      log.playedAt[id] = now;
      log.lastVisitAt = now;
    }
    expect(Object.keys(log.playedAt)).toHaveLength(VISIT_EVENTS.length);
  });
});

describe("內容符合企劃", () => {
  it("事件至少 3 種，長度 5–15 秒，台詞都在事件結束前開始", () => {
    expect(VISIT_EVENTS.length).toBeGreaterThanOrEqual(3);
    for (const { durationMs, lines } of VISIT_EVENTS) {
      expect(durationMs).toBeGreaterThanOrEqual(5000);
      expect(durationMs).toBeLessThanOrEqual(15_000);
      expect(lines.every((l) => l.atMs < durationMs - 2000)).toBe(true);
    }
  });

  it("語音台詞至少 20 段，錄音檔名不重複", () => {
    expect(ALL_LINES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ALL_LINES.map((l) => l.id)).size).toBe(ALL_LINES.length);
  });
});
