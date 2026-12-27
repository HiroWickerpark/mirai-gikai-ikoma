# Repository Guidelines（みらい議会＠生駒市）

本リポジトリは team-mirai/mirai-gikai 由来のコードを改変した、生駒市議会の閲覧専用サイト「みらい議会＠生駒市」の専用リポジトリです。個人の非公式運営であり、政党チームみらいの公式サイトではありません。改変内容は README.md に明示しています（AGPL-3.0）。

## 構成

- `web/` のみがアプリ（Next.js / React / TypeScript / Tailwind CSS、Biome、Vitest）。admin・worker・AIチャット・インタビュー・トピック分析・Supabase は除去済みで、再導入しない。
- データ層は Drizzle ORM + @neondatabase/serverless（Neon）。スキーマは `web/src/lib/db/schema.ts`、マイグレーションSQLは `db/migrations/`、seed は `web/scripts/seed.mjs`。
- 接続文字列は環境変数 `DATABASE_URL` のみ。コード・コミット・ログ・報告に秘密情報を書かない。本番は Neon 必須で、JSON フォールバックはローカル検証用（production では `ALLOW_JSON_FALLBACK=1` が無いとエラー）。

## 開発コマンド

- `pnpm install` / `pnpm dev` / `pnpm lint` / `pnpm typecheck` / `pnpm test`
- ローカルビルド確認: `ALLOW_JSON_FALLBACK=1 pnpm build`
- データ検証: `pnpm seed:dry-run`、投入: `DATABASE_URL=... pnpm seed`
- push / PR 作成は原則ユーザーの指示がある場合のみ行う。ただし週次更新チェック（公式サイト確認・データ更新・詳しい版追加・フッター日付更新・snapshot push・デプロイ確認）はユーザーの確定済み標準として事前承認されており、毎回の確認なしに実行する。

## コーディング規約

- Biome（2スペース、ダブルクォート、セミコロン、80文字）。ファイル名はケバブケース、コンポーネントは PascalCase。
- アイコンは `lucide-react` を使う（インラインSVG禁止。ロゴ等の静的アセットは除く）。
- ボタンは `@/components/ui/button` の `Button` を使う。
- 色は `globals.css` のカラートークンを使う。チームみらいのブランドカラーとロゴは使用しない（FORK_GUIDELINES.md）。
- 内部リンクは `@/lib/routes` の関数を使う。新しい page.tsx を追加したら routes.ts にも追加する。
- 純粋関数は `src/lib/` 等に切り出し、`*.test.ts` を同階層に置く。

## コンテンツ・アクセシビリティ規約

- 議案は報告・諮問・決議・請願を含め全件掲載。結果欄に「ー」だけを使わず「議決なし」「採決予定」等の言葉で表示する。
- 一般質問は議員1人ごとのカード。評価・点数付けをしない。未公表の採決・質疑は推測で書かない。議員別賛否は議会報『いこま市議会のうごき』や市公式資料で氏名まで公表・確認できる範囲のみ。
- 会期タブは tablist/tab/tabpanel 関連付け、矢印キー・Home・End 移動、aria-selected と表示内容の一致を保つ。
- 見出しレベルを飛ばさない。リンク文言だけで行き先が分かるようにし（議案名等を含める）、公式資料リンクは PDF・外部リンクであることを文言と aria-label で明示する。
- 注記・フッター含めコントラスト比 4.5:1 以上。フォーカス枠は背景に埋もれない太さ・色にする。
- ヒーロー画像は AI 生成イラストのみ（実写禁止）。alt は空または簡潔にし、キャプションで「AIが生成した画像です」と明記して二重読み上げを避ける。
- 免責文言「これは政党チームみらいが運営しているものではありません」と個人の非公式運営である旨、本リポジトリへのリンクをトップ/about/terms/privacy/フッターに維持する。

## 更新運用（公開後）

- 毎週、生駒市議会公式サイトを確認する。更新するのは議案一覧・審議結果・一般質問・議会報『いこま市議会のうごき』（または会議録の議事要旨）がそろった場合のみ。更新したら公開版を最新に合わせ、確認は不要。確認時に掲載済み内容も公式資料と照合し、誤りはその場で直す。
- 議案の「詳しい版」（bills.detail）は週に約20件ずつ追加する。進捗は `docs/detail-progress.json` で管理し、追加したら status を done にする。実データJSONはリポジトリ直下 `data/` が正本で、Vercel build 時に `DATABASE_URL` があれば自動 seed されるため、手作業の再 seed はしない。
- フッターの最終更新日は `web/src/config/site-meta.ts` の LAST_UPDATED_DATE を週次更新のたびに書き換える。次回更新予定日は +7 日で自動表示される。
- 誤り報告は本リポジトリ（HiroWickerpark/mirai-gikai-ikoma）の Issues で受け付ける。本家のフォーム・寄附ページ等へ誘導しない。
