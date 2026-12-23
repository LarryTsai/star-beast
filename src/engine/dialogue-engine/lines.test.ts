import { describe, expect, it } from "vitest";
import english from "../../../docs/voice-en/lines-en.json";
import { ALL_LINES } from "./lines";

describe("台詞", () => {
  it("每一句都有英文錄音稿", () => {
    const script = english as Record<string, string>;
    for (const { id } of ALL_LINES) expect(script[id], id).toBeTruthy();
  });
});
