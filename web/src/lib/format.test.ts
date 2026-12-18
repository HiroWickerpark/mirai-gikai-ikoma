import { describe, expect, it } from "vitest";
import {
  externalLinkSuffix,
  formatDate,
  normalizeFactionVotes,
  normalizeMemberVotes,
  normalizeResult,
} from "./format";
import { routes } from "./routes";

describe("normalizeResult", () => {
  it("ダッシュだけの結果は言葉に置き換える", () => {
    expect(normalizeResult("ー")).toBe("議決なし");
    expect(normalizeResult("-")).toBe("議決なし");
    expect(normalizeResult("")).toBe("議決なし");
    expect(normalizeResult(null)).toBe("議決なし");
  });
  it("開会中の会期では採決予定とする", () => {
    expect(normalizeResult("ー", "開会中")).toBe("採決予定");
    expect(normalizeResult("", "会期中")).toBe("採決予定");
  });
  it("実際の結果はそのまま返す", () => {
    expect(normalizeResult("原案可決")).toBe("原案可決");
    expect(normalizeResult("不採択", "開会中")).toBe("不採択");
  });
});

describe("externalLinkSuffix", () => {
  it("PDFと通常の外部リンクを区別する", () => {
    expect(externalLinkSuffix("https://example.jp/a.pdf")).toBe(
      "（PDF・外部リンク）"
    );
    expect(externalLinkSuffix("https://example.jp/a.pdf?x=1")).toBe(
      "（PDF・外部リンク）"
    );
    expect(externalLinkSuffix("https://example.jp/page")).toBe(
      "（外部リンク）"
    );
  });
});

describe("normalizeFactionVotes", () => {
  it("配列形式とオブジェクト形式の両方を受ける", () => {
    expect(normalizeFactionVotes([{ faction: "会派A", vote: "賛成" }])).toEqual(
      [{ faction: "会派A", vote: "賛成" }]
    );
    expect(normalizeFactionVotes({ 会派A: "反対" })).toEqual([
      { faction: "会派A", vote: "反対" },
    ]);
    // 実データ形式（stance キー）も受ける
    expect(
      normalizeFactionVotes([{ faction: "会派A", stance: "賛成" }])
    ).toEqual([{ faction: "会派A", vote: "賛成" }]);
    expect(normalizeFactionVotes(null)).toBeNull();
    expect(normalizeFactionVotes([])).toBeNull();
  });
});

describe("normalizeMemberVotes", () => {
  it("議員別賛否の配列を受ける", () => {
    expect(
      normalizeMemberVotes([
        { member: "議員A", faction: "会派X", vote: "賛成" },
        { member: "", faction: "会派X", vote: "反対" },
      ])
    ).toEqual([{ member: "議員A", faction: "会派X", vote: "賛成" }]);
    expect(normalizeMemberVotes(null)).toBeNull();
    expect(normalizeMemberVotes([])).toBeNull();
  });
});

describe("formatDate / routes", () => {
  it("日付を日本語表記にする", () => {
    expect(formatDate("2026-03-05")).toBe("2026年3月5日");
    expect(formatDate(null)).toBe("日付未定");
  });
  it("議案詳細ルートを生成する", () => {
    expect(routes.billDetail("r8-3-1")).toBe("/bills/r8-3-1");
  });
});
