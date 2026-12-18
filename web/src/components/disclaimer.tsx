import {
  GITHUB_REPO,
  UPSTREAM_GITHUB_REPO,
  UPSTREAM_SITE,
} from "@/config/external-links";
import { ExternalLink } from "./external-link";

/** 免責文言＋非公式運営の明記＋ソース公開リンク（FORK_GUIDELINES必須） */
export function Disclaimer() {
  return (
    <div className="disclaimer">
      <p>
        <strong>
          これは政党チームみらいが運営しているものではありません。
        </strong>
        本サイト「みらい議会＠生駒市」は、個人が非公式に運営する、生駒市議会の記録を閲覧するためのサイトです。生駒市・生駒市議会の公式サイトでもありません。
      </p>
      <p>
        本サイトのソースコードは{" "}
        <ExternalLink href={GITHUB_REPO}>
          本サイトのリポジトリ（HiroWickerpark/mirai-gikai-ikoma）
        </ExternalLink>{" "}
        で公開しています。由来元である本家「みらい議会」は{" "}
        <ExternalLink href={UPSTREAM_SITE}>本家サイト</ExternalLink>、fork元は{" "}
        <ExternalLink href={UPSTREAM_GITHUB_REPO}>
          由来元リポジトリ（team-mirai/mirai-gikai）
        </ExternalLink>{" "}
        です。
      </p>
    </div>
  );
}
