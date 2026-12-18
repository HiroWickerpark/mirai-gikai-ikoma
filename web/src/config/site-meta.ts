/**
 * サイトの更新日管理。
 * 週次更新（公式サイト確認）のたびに LAST_UPDATED_DATE を更新する。
 * 次回更新予定日は更新確認の間隔（1週間）に合わせて自動計算する。
 */
export const LAST_UPDATED_DATE = "2026-12-18";

/** 更新確認の間隔（日） */
export const UPDATE_INTERVAL_DAYS = 7;

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** 次回更新予定日（最終更新日 + 1週間） */
export const NEXT_UPDATE_DATE = addDays(
  LAST_UPDATED_DATE,
  UPDATE_INTERVAL_DAYS
);
