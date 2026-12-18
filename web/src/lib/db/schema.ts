import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
} from "drizzle-orm/pg-core";
import type { FactionVote, MemberVote, SourceLink } from "../types";

/**
 * みらい議会＠生駒市 スキーマ（新規設計）。
 * JSON データ（sessions / bills / questions / members）と同形。
 * マイグレーションSQLは repo ルートの db/migrations/ に置く。
 */
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default(""),
  fiscalYear: integer("fiscal_year").notNull(),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  status: text("status").notNull().default(""),
  summary: text("summary").notNull().default(""),
  sourceUrl: text("source_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const bills = pgTable(
  "bills",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    number: text("number").notNull().default(""),
    category: text("category").notNull().default(""),
    title: text("title").notNull(),
    result: text("result").notNull().default(""),
    resultDetail: text("result_detail").notNull().default(""),
    summary: text("summary").notNull().default(""),
    detail: text("detail").notNull().default(""),
    factionVotes: jsonb("faction_votes").$type<FactionVote[] | null>(),
    memberVotes: jsonb("member_votes").$type<MemberVote[] | null>(),
    sourceUrl: text("source_url"),
    sourceLabel: text("source_label").notNull().default(""),
    sourceUrls: jsonb("source_urls")
      .$type<SourceLink[]>()
      .notNull()
      .default([]),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("bills_session_id_idx").on(table.sessionId)]
);

export const generalQuestions = pgTable(
  "general_questions",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    memberName: text("member_name").notNull(),
    faction: text("faction").notNull().default(""),
    kind: text("kind").notNull().default("一般質問"),
    themes: jsonb("themes").$type<string[]>().notNull().default([]),
    summary: text("summary").notNull().default(""),
    basis: text("basis").notNull().default(""),
    sourceUrls: jsonb("source_urls")
      .$type<SourceLink[]>()
      .notNull()
      .default([]),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("general_questions_session_id_idx").on(table.sessionId)]
);

export const members = pgTable("members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  reading: text("reading").notNull().default(""),
  faction: text("faction").notNull().default(""),
  isFactionRepresentative: boolean("is_faction_representative")
    .notNull()
    .default(false),
  partyFiling: text("party_filing"),
  role: text("role"),
  note: text("note").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});
