import type { FactionVote, MemberVote } from "./types";

/**
 * 結果欄の表示用ラベル。「ー」だけの表示は使わず、言葉で示す。
 * 空欄・ダッシュ類は、会期が開会中なら「採決予定」、そうでなければ「議決なし」。
 */
export function normalizeResult(
  result: string | null | undefined,
  sessionStatus?: string
): string {
  const value = (result ?? "").trim();
  if (value && !/^[ー\-–—・]+$/.test(value)) return value;
  if (sessionStatus && /(開会中|会期中|審議中|予定)/.test(sessionStatus)) {
    return "採決予定";
  }
  return "議決なし";
}

export function isPdfUrl(url: string): boolean {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().includes(".pdf");
  }
}

/** 外部リンクであること（PDFの場合はその旨も）を文言で明示する */
export function externalLinkSuffix(url: string): string {
  return isPdfUrl(url) ? "（PDF・外部リンク）" : "（外部リンク）";
}

export function normalizeFactionVotes(raw: unknown): FactionVote[] | null {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const votes = raw
      .filter(
        (v): v is Record<string, unknown> => typeof v === "object" && v !== null
      )
      .map((v) => ({
        faction: String(v.faction ?? v.name ?? ""),
        vote: String(v.vote ?? v.stance ?? v.result ?? ""),
        ...(v.note ? { note: String(v.note) } : {}),
      }))
      .filter((v) => v.faction && v.vote);
    return votes.length ? votes : null;
  }
  if (typeof raw === "object") {
    const votes = Object.entries(raw as Record<string, unknown>).map(
      ([faction, vote]) => ({ faction, vote: String(vote) })
    );
    return votes.length ? votes : null;
  }
  return null;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "日付未定";
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return value;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

export function normalizeMemberVotes(raw: unknown): MemberVote[] | null {
  if (!Array.isArray(raw)) return null;
  const votes = raw
    .filter(
      (v): v is Record<string, unknown> => typeof v === "object" && v !== null
    )
    .map((v) => ({
      member: String(v.member ?? v.name ?? ""),
      faction: String(v.faction ?? ""),
      vote: String(v.vote ?? v.stance ?? ""),
    }))
    .filter((v) => v.member && v.vote);
  return votes.length ? votes : null;
}
