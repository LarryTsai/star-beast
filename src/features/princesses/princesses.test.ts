import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import type { PrincessRecord } from "../../shared/types/game";
import {
  companionOf, DRESSES, dressesOf, dressLine, helloLine, PRINCESS_CHAT, PRINCESSES, princessProgress,
} from "./princesses";

const today = new Date(2026, 11, 16, 9);
const yesterday = new Date(2026, 11, 15, 9);
const came = (princessId: string, at: Date, pickedAt = at): PrincessRecord => ({
  princessId, dressId: "apple", arrivedAt: at.toISOString(), pickedAt: pickedAt.toISOString(),
});

describe("公主", () => {
  it("白雪公主一開始就來，其他人要星星夠", () => {
    expect(princessProgress(0, [], today).knocking?.id).toBe("snow-white");
    const rows = [came("snow-white", yesterday)];
    expect(princessProgress(20, rows, today)).toMatchObject({ next: { id: "cinderella" }, remaining: 5 });
    expect(princessProgress(25, rows, today).knocking?.id).toBe("cinderella");
  });

  it("星星再多，一天也只來一位", () => {
    const progress = princessProgress(500, [came("snow-white", today)], today);
    expect(progress.knocking).toBeUndefined();
    expect(progress.remaining).toBe(0);
  });

  it("全部都來了就沒有下一位", () => {
    expect(princessProgress(500, PRINCESSES.map((p) => came(p.id, yesterday)), today)).toEqual({});
  });

  it("每位公主都帶洋裝來，最後選的公主跟在身邊", () => {
    expect(PRINCESSES.every((p) => DRESSES.some((d) => d.from === p.id))).toBe(true);
    expect(dressesOf([came("cinderella", today)]).map((d) => d.id)).toEqual(["snowflake", "gold"]);
    expect(companionOf([])).toBeUndefined();
    expect(companionOf([came("snow-white", yesterday, today), came("cinderella", yesterday)])?.princessId).toBe("snow-white");
  });

  it("畫面上的英文和錄音稿一樣", () => {
    const lines = [...PRINCESSES.map(helloLine), ...DRESSES.map(dressLine), ...PRINCESS_CHAT.map((c) => c.line)];
    const script = english as Record<string, string>;
    for (const { id, text } of lines) expect(script[id]).toBe(text.split("\n")[0]);
  });
});
