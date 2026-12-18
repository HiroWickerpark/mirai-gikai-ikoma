export interface Session {
  id: string;
  slug: string;
  name: string;
  kind: string;
  fiscalYear: number;
  startDate: string | null;
  endDate: string | null;
  status: string;
  summary: string;
  sourceUrl: string | null;
  sortOrder: number;
}

export interface FactionVote {
  faction: string;
  vote: string;
  note?: string;
}

/** 議員別賛否（議会報『いこま市議会のうごき』議決結果に公表された分のみ） */
export interface MemberVote {
  member: string;
  faction: string;
  vote: string;
}

export interface Bill {
  id: string;
  sessionId: string;
  number: string;
  category: string;
  title: string;
  result: string;
  resultDetail: string;
  summary: string;
  /** 詳しい版（議事ベースの詳細。週次で順次追加。未追加は空文字） */
  detail: string;
  factionVotes: FactionVote[] | null;
  memberVotes: MemberVote[] | null;
  sourceUrl: string | null;
  sourceLabel: string;
  /** 追加の公式資料リンク（議会報の議決結果・議事要旨等） */
  sourceUrls: SourceLink[];
  sortOrder: number;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface GeneralQuestion {
  id: string;
  sessionId: string;
  memberName: string;
  faction: string;
  kind: string;
  themes: string[];
  summary: string;
  basis: string;
  sourceUrls: SourceLink[];
  sortOrder: number;
}

export interface Member {
  id: string;
  name: string;
  reading: string;
  faction: string;
  isFactionRepresentative: boolean;
  partyFiling: string | null;
  role: string | null;
  note: string;
  sortOrder: number;
}

export interface SiteData {
  sessions: Session[];
  bills: Bill[];
  questions: GeneralQuestion[];
  members: Member[];
}
