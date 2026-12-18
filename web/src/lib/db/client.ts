import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Neon (Postgres) 接続。接続文字列は環境変数 DATABASE_URL のみから読む。
 * 本番（Vercel）では DATABASE_URL の設定が必須。コードに接続文字列を書かない。
 */
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return drizzle(neon(url), { schema });
}
