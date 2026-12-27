import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/external-link";
import { getBillById } from "@/lib/data/repository";
import { formatDate, normalizeResult } from "@/lib/format";
import { routes } from "@/lib/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const found = await getBillById(decodeURIComponent(id));
  if (!found) return { title: "議案が見つかりません" };
  return {
    title: `${found.bill.number ? `${found.bill.number} ` : ""}${found.bill.title}`,
    description: found.bill.summary || undefined,
  };
}

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const found = await getBillById(decodeURIComponent(id));
  if (!found) notFound();
  const { bill, session } = found;
  return (
    <>
      <p>
        <Link href={routes.home()}>トップ（会期ごとの記録）へ戻る</Link>
      </p>
      <h1>
        {bill.number ? `${bill.number} ` : ""}
        {bill.title}
      </h1>
      <p className="meta">
        {session
          ? `${session.name}（${formatDate(session.startDate)}${session.endDate ? `〜${formatDate(session.endDate)}` : "〜"}）`
          : "会期未登録"}
        {`・区分：${bill.category || "議案"}`}
      </p>

      <h2>審議結果</h2>
      <p>
        <strong>{normalizeResult(bill.result, session?.status)}</strong>
        {bill.resultDetail ? `（${bill.resultDetail}）` : ""}
      </p>

      <h2>概要</h2>
      {bill.summary ? (
        <p>{bill.summary}</p>
      ) : (
        <p>概要はまだ登録されていません。公式資料でご確認ください。</p>
      )}

      <h2>詳しい版</h2>
      {bill.detail ? (
        bill.detail
          .split(/\n{2,}/)
          .map((paragraph) => <p key={paragraph}>{paragraph}</p>)
      ) : (
        <p className="note">
          詳しい版は、公式資料（議会報『いこま市議会のうごき』の議事要旨・会議録等）に基づいて、週に約20件ずつ順次追加しています。
        </p>
      )}

      {bill.factionVotes && bill.factionVotes.length > 0 ? (
        <>
          <h2>会派別の賛否</h2>
          <p className="note">
            公式資料で公表されている範囲のみ掲載しています。
          </p>
          <table>
            <caption className="note">{`${bill.title}の会派別賛否`}</caption>
            <thead>
              <tr>
                <th scope="col">会派</th>
                <th scope="col">賛否</th>
              </tr>
            </thead>
            <tbody>
              {bill.factionVotes.map((vote) => (
                <tr key={vote.faction}>
                  <th scope="row">{vote.faction}</th>
                  <td>
                    {vote.vote}
                    {vote.note ? `（${vote.note}）` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}

      {bill.memberVotes && bill.memberVotes.length > 0 ? (
        <>
          <h2>議員別の賛否</h2>
          <p className="note">
            市公式資料で公表されている議員別賛否です（出典は下の公式資料リンク。会派名は議会報『いこま市議会のうごき』議決結果の公表時点の表記で、表記が確認できない場合は「会派表記なし」としています）。
          </p>
          <div className="table-wrap">
            <table>
              <caption className="note">{`${bill.number} ${bill.title}の議員別賛否`}</caption>
              <thead>
                <tr>
                  <th scope="col">議員</th>
                  <th scope="col">会派</th>
                  <th scope="col">賛否</th>
                </tr>
              </thead>
              <tbody>
                {bill.memberVotes.map((vote) => (
                  <tr key={vote.member}>
                    <th scope="row">{vote.member}議員</th>
                    <td>{vote.faction || "会派表記なし"}</td>
                    <td>{vote.vote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <h2>公式資料</h2>
      {bill.sourceUrl ? (
        <p>
          <ExternalLink href={bill.sourceUrl}>
            {`${bill.title}の公式資料${bill.sourceLabel ? `（${bill.sourceLabel}）` : ""}`}
          </ExternalLink>
        </p>
      ) : (
        <p>公式資料へのリンクはまだ登録されていません。</p>
      )}
      {bill.sourceUrls.length > 0 ? (
        <ul className="source-list">
          {bill.sourceUrls.map((source) => (
            <li key={source.url}>
              <ExternalLink href={source.url}>
                {`${bill.number} ${bill.title}：${source.label}`}
              </ExternalLink>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
