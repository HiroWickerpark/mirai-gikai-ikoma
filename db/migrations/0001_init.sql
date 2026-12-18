-- みらい議会＠生駒市 初期スキーマ（Neon / Postgres）
-- 適用: DATABASE_URL を設定して `pnpm seed` を実行すると自動適用される。
-- 手動適用する場合は Neon の SQL Editor 等でこのファイルを実行する。

create table if not exists sessions (
  id text primary key,
  slug text not null unique,
  name text not null,
  kind text not null default '',
  fiscal_year integer not null,
  start_date date,
  end_date date,
  status text not null default '',
  summary text not null default '',
  source_url text,
  sort_order integer not null default 0
);

create table if not exists bills (
  id text primary key,
  session_id text not null references sessions (id) on delete cascade,
  number text not null default '',
  category text not null default '',
  title text not null,
  result text not null default '',
  result_detail text not null default '',
  summary text not null default '',
  detail text not null default '',
  faction_votes jsonb,
  member_votes jsonb,
  source_url text,
  source_label text not null default '',
  source_urls jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0
);

create index if not exists bills_session_id_idx on bills (session_id);

create table if not exists general_questions (
  id text primary key,
  session_id text not null references sessions (id) on delete cascade,
  member_name text not null,
  faction text not null default '',
  kind text not null default '一般質問',
  themes jsonb not null default '[]'::jsonb,
  summary text not null default '',
  basis text not null default '',
  source_urls jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0
);

create index if not exists general_questions_session_id_idx
  on general_questions (session_id);

create table if not exists members (
  id text primary key,
  name text not null,
  reading text not null default '',
  faction text not null default '',
  is_faction_representative boolean not null default false,
  party_filing text,
  role text,
  note text not null default '',
  sort_order integer not null default 0
);
