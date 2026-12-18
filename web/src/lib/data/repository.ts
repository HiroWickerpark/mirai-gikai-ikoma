import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "../db/client";
import { bills, generalQuestions, members, sessions } from "../db/schema";
import { normalizeFactionVotes, normalizeMemberVotes } from "../format";
import type {
  Bill,
  GeneralQuestion,
  Member,
  Session,
  SiteData,
} from "../types";

/**
 * データ取得層（repository）。
 *
 * 本番は Neon (Postgres) が必須で、接続文字列は環境変数 DATABASE_URL のみ。
 * DATABASE_URL 未設定時は、ローカル検証用に JSON ファイルを直接読む
 * フォールバックを使う（data/ 配下、無ければ同梱モック）。
 * 本番で誤ってモック表示にならないよう、production かつ
 * ALLOW_JSON_FALLBACK=1 が無い場合はエラーにする。
 */

function jsonCandidates(): string[] {
  const cwd = process.cwd();
  const dirs = [
    process.env.IKOMA_DATA_DIR,
    path.join(cwd, "..", "..", "data"), // ワークスペース直下の data/（開発時）
    path.join(cwd, "..", "data"), // repo/data
    path.join(cwd, "data"),
    path.join(cwd, "src", "lib", "data", "mock"), // 同梱モック
  ].filter((d): d is string => Boolean(d));
  return dirs;
}

function readJsonArray(dir: string, names: string[]): unknown[] | null {
  for (const name of names) {
    const file = path.join(dir, name);
    if (existsSync(file)) {
      const parsed: unknown = JSON.parse(readFileSync(file, "utf-8"));
      if (!Array.isArray(parsed)) {
        throw new Error(`${file} は配列形式のJSONである必要があります`);
      }
      return parsed;
    }
  }
  return null;
}

function loadJsonData(): SiteData {
  for (const dir of jsonCandidates()) {
    const rawSessions = readJsonArray(dir, ["sessions.json"]);
    if (!rawSessions) continue;
    const rawBills = readJsonArray(dir, ["bills.json"]) ?? [];
    const rawQuestions =
      readJsonArray(dir, [
        "questions.json",
        "general_questions.json",
        "general-questions.json",
      ]) ?? [];
    const rawMembers = readJsonArray(dir, ["members.json"]) ?? [];
    return normalizeSiteData(rawSessions, rawBills, rawQuestions, rawMembers);
  }
  throw new Error(
    "データJSONが見つかりません。DATABASE_URL を設定するか、data/ にJSONを置いてください。"
  );
}

type Raw = Record<string, unknown>;
const str = (v: unknown, fallback = "") =>
  v === null || v === undefined ? fallback : String(v);
const strOrNull = (v: unknown) =>
  v === null || v === undefined || v === "" ? null : String(v);
const num = (v: unknown, fallback = 0) =>
  typeof v === "number" ? v : Number(v ?? fallback) || fallback;

function normalizeSiteData(
  rawSessions: unknown[],
  rawBills: unknown[],
  rawQuestions: unknown[],
  rawMembers: unknown[]
): SiteData {
  const bySort = <T extends { sortOrder: number }>(a: T, b: T) =>
    a.sortOrder - b.sortOrder;
  const sessionList: Session[] = (rawSessions as Raw[])
    .map((s) => ({
      id: str(s.id),
      slug: str(s.slug, str(s.id)),
      name: str(s.name),
      kind: str(s.kind),
      fiscalYear: num(s.fiscalYear),
      startDate: strOrNull(s.startDate),
      endDate: strOrNull(s.endDate),
      status: str(s.status),
      summary: str(s.summary),
      sourceUrl: strOrNull(s.sourceUrl),
      sortOrder: num(s.sortOrder),
    }))
    .sort(bySort);
  const billList: Bill[] = (rawBills as Raw[])
    .map((b) => ({
      id: str(b.id),
      sessionId: str(b.sessionId),
      number: str(b.number),
      category: str(b.category),
      title: str(b.title),
      result: str(b.result),
      resultDetail: str(b.resultDetail),
      summary: str(b.summary),
      detail: str(b.detail),
      factionVotes: normalizeFactionVotes(b.factionVotes),
      memberVotes: normalizeMemberVotes(b.memberVotes),
      sourceUrl: strOrNull(b.sourceUrl),
      sourceLabel: str(b.sourceLabel),
      sourceUrls: Array.isArray(b.sourceUrls)
        ? (b.sourceUrls as Raw[])
            .map((s) => ({ label: str(s.label), url: str(s.url) }))
            .filter((s) => s.url)
        : [],
      sortOrder: num(b.sortOrder),
    }))
    .sort(bySort);
  const questionList: GeneralQuestion[] = (rawQuestions as Raw[])
    .map((q) => ({
      id: str(q.id),
      sessionId: str(q.sessionId),
      memberName: str(q.memberName),
      faction: str(q.faction),
      kind: str(q.kind, "一般質問"),
      themes: Array.isArray(q.themes) ? q.themes.map((t) => String(t)) : [],
      summary: str(q.summary),
      basis: str(q.basis),
      sourceUrls: Array.isArray(q.sourceUrls)
        ? (q.sourceUrls as Raw[])
            .map((s) => ({ label: str(s.label), url: str(s.url) }))
            .filter((s) => s.url)
        : [],
      sortOrder: num(q.sortOrder),
    }))
    .sort(bySort);
  const memberList: Member[] = (rawMembers as Raw[])
    .map((m) => ({
      id: str(m.id),
      name: str(m.name),
      reading: str(m.reading),
      faction: str(m.faction),
      isFactionRepresentative:
        m.isFactionRepresentative === true ||
        m.isFactionRepresentative === "true",
      partyFiling: strOrNull(m.partyFiling),
      role: strOrNull(m.role),
      note: str(m.note),
      sortOrder: num(m.sortOrder),
    }))
    .sort(bySort);
  return {
    sessions: sessionList,
    bills: billList,
    questions: questionList,
    members: memberList,
  };
}

async function loadDbData(): Promise<SiteData> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL が設定されていません");
  const [sessionRows, billRows, questionRows, memberRows] = await Promise.all([
    db.select().from(sessions).orderBy(asc(sessions.sortOrder)),
    db.select().from(bills).orderBy(asc(bills.sortOrder)),
    db.select().from(generalQuestions).orderBy(asc(generalQuestions.sortOrder)),
    db.select().from(members).orderBy(asc(members.sortOrder)),
  ]);
  return normalizeSiteData(
    sessionRows as unknown as Raw[],
    billRows as unknown as Raw[],
    questionRows as unknown as Raw[],
    memberRows as unknown as Raw[]
  );
}

export const getSiteData = cache(async (): Promise<SiteData> => {
  if (process.env.DATABASE_URL) return loadDbData();
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_JSON_FALLBACK !== "1"
  ) {
    throw new Error(
      "本番環境では DATABASE_URL（Neon）の設定が必須です。" +
        "ローカル検証でJSONフォールバックを使う場合は ALLOW_JSON_FALLBACK=1 を設定してください。"
    );
  }
  return loadJsonData();
});

export async function getBillById(id: string): Promise<{
  bill: Bill;
  session: Session | undefined;
} | null> {
  const db = process.env.DATABASE_URL ? getDb() : null;
  if (db) {
    const rows = await db.select().from(bills).where(eq(bills.id, id)).limit(1);
    if (!rows[0]) return null;
    const data = normalizeSiteData([], rows as unknown as Raw[], [], []);
    const bill = data.bills[0];
    const sessionRows = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, bill.sessionId))
      .limit(1);
    const session = sessionRows[0]
      ? normalizeSiteData(sessionRows as unknown as Raw[], [], [], [])
          .sessions[0]
      : undefined;
    return { bill, session };
  }
  const data = await getSiteData();
  const bill = data.bills.find((b) => b.id === id);
  if (!bill) return null;
  return {
    bill,
    session: data.sessions.find((s) => s.id === bill.sessionId),
  };
}
