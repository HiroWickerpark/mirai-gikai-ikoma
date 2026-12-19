import type { Metadata } from "next";
import { ExternalLink } from "@/components/external-link";
import { getSiteData } from "@/lib/data/repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "議員名簿" };

export default async function MembersPage() {
  const { members } = await getSiteData();
  return (
    <>
      <h1>議員名簿</h1>
      <p>
        生駒市議会議員の名簿です。会派と役職は市議会公式の議員名簿（令和8年11月20日現在）および議員役員構成表（令和8年11月27日現在）に基づきます。所属党派（選挙時の届出）は、生駒市選挙管理委員会事務局の公式選挙記録（令和5年4月23日執行）で確認できたものを表示します。記録の略称（自民・公明・維新・共産）は正式名称に展開して表示しています。会派と選挙時の党派は異なる場合があります。
      </p>
      <p>
        出典：
        <ExternalLink href="https://www.city.ikoma.lg.jp/gikai/cmsfiles/contents/0000009/9305/kaiha_r0811.pdf">
          生駒市議会議員名簿〔会派別〕（令和8年11月20日現在）
        </ExternalLink>
        、
        <ExternalLink href="https://www.city.ikoma.lg.jp/cmsfiles/contents/0000002/2468/senkyo02.pdf">
          生駒市議会議員選挙の記録（選挙管理委員会事務局）
        </ExternalLink>
      </p>
      <h2>{`議員一覧（全${members.length}人）`}</h2>
      {members.length === 0 ? (
        <p>議員データはまだ登録されていません。</p>
      ) : (
        <ul className="card-list">
          {members.map((member) => (
            <li key={member.id} className="card">
              <h3>
                {member.name}議員
                {member.reading ? `（${member.reading}）` : ""}
              </h3>
              <ul>
                <li>{`会派：${member.faction || "未登録"}${member.isFactionRepresentative ? "（会派代表者）" : ""}`}</li>
                <li>
                  {member.partyFiling
                    ? `所属党派（選挙時の届出）：${member.partyFiling}`
                    : "所属党派（選挙時の届出）：公式資料で確認できていないため表示していません＊"}
                </li>
                {member.role ? <li>{`役職：${member.role}`}</li> : null}
              </ul>
              {member.note ? <p className="note">{member.note}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
