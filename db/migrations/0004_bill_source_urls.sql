-- 議案の追加公式資料リンク（議会報の議決結果・議事要旨等）
alter table bills add column if not exists source_urls jsonb not null default '[]'::jsonb;
