/**
 * Neon へデータを投入する seed スクリプト。
 *
 * 使い方:
 *   DATABASE_URL=... pnpm --filter web seed          # 実データ投入
 *   pnpm --filter web seed -- --dry-run              # JSON検証のみ（DB不要）
 *   pnpm --filter web seed -- --mock --dry-run       # 同梱モックで検証
 *
 * データJSONの探索順: $DATA_DIR → ../../../data（ワークスペース直下）
 *   → ../../data（repo/data）→ 同梱モック（src/lib/data/mock）。
 * 接続文字列は環境変数 DATABASE_URL のみから読む。コードに書かないこと。
 * マイグレーションSQL（db/migrations/*.sql）もあわせて適用する。
 * Vercel の build から --if-configured で呼ばれた場合は、DATABASE_URL が
 * 設定されているときだけ投入し、未設定なら初回デプロイを止めずにスキップする。
 * これにより、運営者が Neon の画面で SQL を貼る作業は不要になる。
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const ifConfigured = args.has("--if-configured");

function dataDir() {
  const candidates = [
    process.env.DATA_DIR,
    path.join(here, "..", "..", "..", "data"),
    path.join(here, "..", "..", "data"),
    path.join(here, "..", "src", "lib", "data", "mock"),
  ].filter(Boolean);
  if (args.has("--mock")) return candidates[candidates.length - 1];
  for (const dir of candidates) {
    if (existsSync(path.join(dir, "sessions.json"))) return dir;
  }
  throw new Error(
    "sessions.json が見つかりません。DATA_DIR を指定してください。"
  );
}

function readArray(dir, names, required = false) {
  for (const name of names) {
    const file = path.join(dir, name);
    if (existsSync(file)) {
      const parsed = JSON.parse(readFileSync(file, "utf-8"));
      if (!Array.isArray(parsed)) throw new Error(`${file} は配列が必要です`);
      return parsed;
    }
  }
  if (required) throw new Error(`${dir} に ${names[0]} がありません`);
  return [];
}

function validate(data) {
  const errors = [];
  const checkIds = (rows, label) => {
    const seen = new Set();
    for (const row of rows) {
      if (!row.id) errors.push(`${label}: id が無い行があります`);
      if (seen.has(row.id)) errors.push(`${label}: id 重複 ${row.id}`);
      seen.add(row.id);
    }
    return seen;
  };
  const sessionIds = checkIds(data.sessions, "sessions");
  checkIds(data.bills, "bills");
  checkIds(data.questions, "questions");
  checkIds(data.members, "members");
  for (const s of data.sessions) {
    if (!s.name) errors.push(`sessions ${s.id}: name が必要です`);
    if (typeof s.fiscalYear !== "number")
      errors.push(`sessions ${s.id}: fiscalYear は数値が必要です`);
  }
  for (const b of data.bills) {
    if (!b.title) errors.push(`bills ${b.id}: title が必要です`);
    if (!sessionIds.has(b.sessionId))
      errors.push(
        `bills ${b.id}: sessionId ${b.sessionId} が sessions にありません`
      );
  }
  for (const q of data.questions) {
    if (!q.memberName) errors.push(`questions ${q.id}: memberName が必要です`);
    if (!sessionIds.has(q.sessionId))
      errors.push(
        `questions ${q.id}: sessionId ${q.sessionId} が sessions にありません`
      );
  }
  for (const m of data.members) {
    if (!m.name) errors.push(`members ${m.id}: name が必要です`);
  }
  if (errors.length) {
    throw new Error(`データ検証エラー:
- ${errors.join("\n- ")}`);
  }
}

const dir = dataDir();
const data = {
  sessions: readArray(dir, ["sessions.json"], true),
  bills: readArray(dir, ["bills.json"]),
  questions: readArray(dir, [
    "questions.json",
    "general_questions.json",
    "general-questions.json",
  ]),
  members: readArray(dir, ["members.json"]),
};
validate(data);
console.log(
  `データ検証OK (${dir}): sessions=${data.sessions.length} bills=${data.bills.length} questions=${data.questions.length} members=${data.members.length}`
);
if (dryRun) {
  console.log("--dry-run のためDBへは投入しません。");
  process.exit(0);
}

const url = process.env.DATABASE_URL;
if (!url) {
  if (ifConfigured) {
    console.log(
      "DATABASE_URL 未設定のため seed をスキップします（設定後の再デプロイで投入されます）。"
    );
    process.exit(0);
  }
  throw new Error(
    "DATABASE_URL が設定されていません（Vercel環境変数等で設定してください）。"
  );
}
const sql = neon(url);

// マイグレーション適用
const migrationsDir = path.join(here, "..", "..", "db", "migrations");
for (const file of readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  const text = readFileSync(path.join(migrationsDir, file), "utf-8");
  const statements = text
    .split(/;\s*\n/)
    .map((s) => s.replace(/--.*$/gm, "").trim())
    .filter(Boolean);
  for (const statement of statements) {
    await sql.query(statement);
  }
  console.log(`migration applied: ${file}`);
}

const queries = [
  sql`delete from general_questions`,
  sql`delete from bills`,
  sql`delete from members`,
  sql`delete from sessions`,
];
for (const s of data.sessions) {
  queries.push(sql`
    insert into sessions (id, slug, name, kind, fiscal_year, start_date, end_date, status, summary, source_url, sort_order)
    values (${s.id}, ${s.slug ?? s.id}, ${s.name}, ${s.kind ?? ""}, ${s.fiscalYear},
      ${s.startDate ?? null}, ${s.endDate ?? null}, ${s.status ?? ""},
      ${s.summary ?? ""}, ${s.sourceUrl ?? null}, ${s.sortOrder ?? 0})`);
}
for (const b of data.bills) {
  queries.push(sql`
    insert into bills (id, session_id, number, category, title, result, result_detail, summary, detail, faction_votes, member_votes, source_url, source_label, source_urls, sort_order)
    values (${b.id}, ${b.sessionId}, ${b.number ?? ""}, ${b.category ?? ""}, ${b.title},
      ${b.result ?? ""}, ${b.resultDetail ?? ""}, ${b.summary ?? ""}, ${b.detail ?? ""},
      ${b.factionVotes ? JSON.stringify(b.factionVotes) : null}::jsonb,
      ${b.memberVotes ? JSON.stringify(b.memberVotes) : null}::jsonb,
      ${b.sourceUrl ?? null}, ${b.sourceLabel ?? ""},
      ${JSON.stringify(b.sourceUrls ?? [])}::jsonb, ${b.sortOrder ?? 0})`);
}
for (const q of data.questions) {
  queries.push(sql`
    insert into general_questions (id, session_id, member_name, faction, kind, themes, summary, basis, source_urls, sort_order)
    values (${q.id}, ${q.sessionId}, ${q.memberName}, ${q.faction ?? ""},
      ${q.kind ?? "一般質問"}, ${JSON.stringify(q.themes ?? [])}::jsonb,
      ${q.summary ?? ""}, ${q.basis ?? ""},
      ${JSON.stringify(q.sourceUrls ?? [])}::jsonb, ${q.sortOrder ?? 0})`);
}
for (const m of data.members) {
  queries.push(sql`
    insert into members (id, name, reading, faction, is_faction_representative, party_filing, role, note, sort_order)
    values (${m.id}, ${m.name}, ${m.reading ?? ""}, ${m.faction ?? ""},
      ${m.isFactionRepresentative === true || m.isFactionRepresentative === "true"}, ${m.partyFiling ?? null},
      ${m.role ?? null}, ${m.note ?? ""}, ${m.sortOrder ?? 0})`);
}
await sql.transaction(queries);
console.log("Neon への投入が完了しました。");
