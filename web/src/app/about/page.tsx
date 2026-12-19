import type { Metadata } from "next";
import { Disclaimer } from "@/components/disclaimer";
import { ExternalLink } from "@/components/external-link";
import {
  GITHUB_ISSUES,
  GITHUB_REPO,
  IKOMA_CITY_COUNCIL,
} from "@/config/external-links";

export const metadata: Metadata = { title: "このサイトについて" };

export default function AboutPage() {
  return (
    <>
      <h1>このサイトについて</h1>
      <Disclaimer />
      <h2>目的</h2>
      <p>
        「みらい議会＠生駒市」は、生駒市議会の定例会・臨時会ごとに、議案・審議結果・一般質問・議員名簿を公式資料に基づいてまとめ、市民が議会の記録をたどりやすくするための、個人が非公式に運営する閲覧専用サイトです。令和8年（2026年）の全7会期を掲載しています。
      </p>
      <h2>掲載方針</h2>
      <ul>
        <li>
          議案は報告・諮問・陳情・議員提出議案を含めて、公式一覧にあるものを全件掲載します。
        </li>
        <li>
          一般質問は議員1人ごとにまとめ、何を聞き、どう答えられたかを示します。評価・点数付けはしません。答弁要旨が未公表の会期は、通告項目のみを示し、その旨を明記します。
        </li>
        <li>
          未公表の採決結果や質疑は推測で書きません。結果が未公表のものは「採決予定・未公表」、議決を伴わないものは「議決なし」と言葉で表示します。
        </li>
        <li>
          議員別の賛否は、議会報『いこま市議会のうごき』の「議決結果」や市公式資料で氏名まで公表・確認できる範囲のみ掲載します。公表されていない会期・議案については表を作りません。
        </li>
        <li>
          AIチャット、法案インタビュー、トピック分析などのAI機能はありません。
        </li>
        <li>
          毎週、生駒市議会の公式サイトを確認し、議案一覧・審議結果・一般質問・議会報（または会議録の議事要旨）がそろった場合に更新します。議案の「詳しい版」は週に約20件ずつ追加しています。
        </li>
      </ul>
      <h2>情報源</h2>
      <p>
        生駒市議会が公表する議案一覧・議決結果・一般質問通告書・議会報『いこま市議会のうごき』・議員名簿などの公式資料を情報源としています。各議案・質問のページから公式資料へのリンクを示します。公式資料は{" "}
        <ExternalLink href={IKOMA_CITY_COUNCIL}>
          生駒市議会公式サイト
        </ExternalLink>{" "}
        でも確認できます。
      </p>
      <h2>運営とソースコード</h2>
      <p>
        本サイトは個人の非公式運営です。これは政党チームみらいが運営しているものではありません。ソースコードは{" "}
        <ExternalLink href={GITHUB_REPO}>
          本サイトのリポジトリ（HiroWickerpark/mirai-gikai-ikoma）
        </ExternalLink>{" "}
        で公開しており、本家「みらい議会」（team-mirai/mirai-gikai）由来のコードを改変し、AGPL-3.0
        ライセンスの下で公開しています。トップ画像はAIが生成した画像です。
      </p>
      <h2>誤りの訂正について</h2>
      <p>
        公式資料との相違など誤りを見つけた場合は、
        <ExternalLink href={GITHUB_ISSUES}>
          本サイトのリポジトリのIssues（誤り報告）
        </ExternalLink>
        へお知らせください。公式資料を確認のうえ訂正します。最終的な確認は、必ず生駒市議会の公式資料で行ってください。
      </p>
    </>
  );
}
