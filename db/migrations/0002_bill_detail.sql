-- 議案「詳しい版」追加（週次で順次追加する議事ベース詳細）
alter table bills add column if not exists detail text not null default '';
