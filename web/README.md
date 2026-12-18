# web（みらい議会＠生駒市）

Next.js の公開サイト。全体像・開発手順・データ投入はリポジトリルートの [README.md](../README.md) を参照してください。

- データ取得: `src/lib/data/repository.ts`（本番は Neon 必須、`DATABASE_URL` のみ。未設定時はローカル検証用JSONフォールバック）
- スキーマ: `src/lib/db/schema.ts`（Drizzle ORM）
- seed: `scripts/seed.mjs`（`pnpm --filter web seed` / `--dry-run` で検証のみ）
