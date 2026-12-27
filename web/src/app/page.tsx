import Image from "next/image";
import { Disclaimer } from "@/components/disclaimer";
import { SessionTabs } from "@/features/sessions/client/session-tabs";
import { HERO_IMAGE_BASE64 } from "@/lib/assets/hero-image";
import { getSiteData } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getSiteData();
  return (
    <>
      <h1>みらい議会＠生駒市</h1>
      <p>
        生駒市議会を、議案と一般質問の記録から読むためのサイトです。令和8年（2026年）の全7会期（定例会4回・臨時会3回）を会期ごとにまとめ、何が問われ、どう答えられ、どこで意見が分かれたかを、公式資料に基づいてたどれるようにしています。議案等は報告・諮問・陳情・議員提出議案を含めて全
        {data.bills.length}
        件、一般質問は議員別に全{data.questions.length}
        件掲載しています。質問や答弁への評価・点数付けは行っていません。
      </p>
      <figure className="hero">
        <Image
          src={`data:image/jpeg;base64,${HERO_IMAGE_BASE64}`}
          alt=""
          width={1280}
          height={720}
          priority
          unoptimized
        />
        <figcaption>
          生駒山とケーブルカー、宝山寺門前町を描いたイラスト。AIが生成した画像です。
        </figcaption>
      </figure>
      <Disclaimer />
      <h2>令和8年の流れ（ここまで）</h2>
      <p>
        年の初めは、物価高騰対応の補正予算が1月臨時会でいったん撤回され、内容を見直して再提出・可決されるという異例の経過から始まりました。3月定例会では令和8年度当初予算などが原案可決され、4月臨時会で議長・副議長などの役員改選が行われました。
      </p>
      <p>
        6月定例会では、スマートシティ推進部の新設を含む行政組織条例の改正が賛成10・反対11で否決され、組織のあり方とデジタル推進の進め方が争点になりました。9月定例会では令和7年度一般会計決算が不認定となる一方、都市計画税の余剰金を積み立てる都市計画事業基金の創設は可決され、財政運営への評価と基金による使途の管理が並行して問われました。
      </p>
      <p>
        12月定例会は12月21日に閉会し、議案等の議決結果は公表されています。一般質問の答弁要旨と議員別賛否は、議会報『いこま市議会のうごき』次号・会議録が未公表のため、まだ掲載していません。未公表の内容は推測で書かず、公表され次第、週次更新で反映します。年度の記録はまだ続いています。
      </p>
      <h2>会期ごとの記録</h2>
      <p>
        下の会期タブで、令和8年の7会期を切り替えて見られます。各会期の議案全件と、議員別の一般質問を表示します。タブは矢印キーでも移動できます。
      </p>
      <SessionTabs
        sessions={data.sessions}
        bills={data.bills}
        questions={data.questions}
      />
    </>
  );
}
