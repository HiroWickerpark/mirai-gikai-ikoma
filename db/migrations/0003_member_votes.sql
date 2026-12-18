-- 議員別賛否（議会報『いこま市議会のうごき』議決結果に公表された分のみ）
alter table bills add column if not exists member_votes jsonb;
