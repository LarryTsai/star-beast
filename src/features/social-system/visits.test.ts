import { describe, expect, it } from "vitest";
import { ALL_LINES } from "../../engine/dialogue-engine/lines";
import { callSeasonGuest, drawVisit, SEASON_EVENTS, VISIT_EVENTS, VISIT_GAP_MS, type VisitLog } from "./visits";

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

describe("節日客人", () => {
  it("隨叫隨到，每次換一種活動，聖誕節用聖誕老公公自己的台詞", () => {
    const first = callSeasonGuest("christmas")!;
    expect(first.special).toBe(true);
    expect(first.event.lines.some((l) => l.pool.startsWith("santa"))).toBe(true);
    for (let i = 0; i < 20; i++) expect(callSeasonGuest("christmas", first.event.id)!.event.id).not.toBe(first.event.id);
    // 沒有專屬活動的節日，客人照一般朋友的方式玩
    expect(VISIT_EVENTS).toContain(callSeasonGuest("halloween")!.event);
  });

  it("節日期間自己來的客人有時是節日客人，平常不會", () => {
    const quiet: VisitLog = { lastInteractionAt: 0, lastVisitAt: 0, playedAt: {} };
    const now = VISIT_GAP_MS;
    expect(drawVisit(quiet, now, () => 0)?.special).toBeUndefined();
    expect(drawVisit(quiet, now, () => 0, "christmas")?.special).toBe(true);
    expect(drawVisit(quiet, now, () => 0.5, "christmas")?.special).toBeUndefined();
  });

  it("聖誕活動也符合長度和台詞時間的規定", () => {
    for (const { durationMs, lines } of SEASON_EVENTS.christmas!) {
      expect(durationMs).toBeLessThanOrEqual(15_000);
      expect(lines.every((l) => l.atMs < durationMs - 2000)).toBe(true);
    }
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
