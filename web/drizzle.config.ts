import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit 設定。接続文字列は環境変数 DATABASE_URL のみから読む。
 * 通常のマイグレーション適用は seed スクリプト（db/migrations/*.sql）で行う。
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "../db/migrations",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
