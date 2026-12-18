import { describe, expect, it } from "vitest";
import {
  LAST_UPDATED_DATE,
  NEXT_UPDATE_DATE,
  UPDATE_INTERVAL_DAYS,
} from "./site-meta";

describe("site-meta", () => {
  it("次回更新予定日は最終更新日の1週間後", () => {
    expect(UPDATE_INTERVAL_DAYS).toBe(7);
    const last = new Date(`${LAST_UPDATED_DATE}T00:00:00Z`);
    const next = new Date(`${NEXT_UPDATE_DATE}T00:00:00Z`);
    expect((next.getTime() - last.getTime()) / 86400000).toBe(7);
  });
});
