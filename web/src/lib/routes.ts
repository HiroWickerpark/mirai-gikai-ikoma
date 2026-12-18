/**
 * web アプリの内部ルート定義。app/ 配下の page.tsx と 1:1 対応する。
 * 内部リンクには必ずこのファイルの関数を使うこと。
 */
export const routes = {
  home: () => "/" as const,
  billDetail: (billId: string) =>
    `/bills/${encodeURIComponent(billId)}` as const,
  members: () => "/members" as const,
  about: () => "/about" as const,
  terms: () => "/terms" as const,
  privacy: () => "/privacy" as const,
};
