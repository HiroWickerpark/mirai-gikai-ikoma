import "./globals.css";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { ExternalLink } from "@/components/external-link";
import { GITHUB_ISSUES } from "@/config/external-links";
import { LAST_UPDATED_DATE, NEXT_UPDATE_DATE } from "@/config/site-meta";
import { formatDate } from "@/lib/format";
import { routes } from "@/lib/routes";

const siteTitle = "みらい議会＠生駒市";
const siteDescription =
  "生駒市議会の議案・審議結果・一般質問・議員名簿を、公式資料に基づいて閲覧できる個人運営の非公式サイトです。";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000"
  ),
  title: {
    default: siteTitle,
    template: `%s｜${siteTitle}`,
  },
  description: siteDescription,
  keywords: [
    "生駒市議会",
    "議案",
    "一般質問",
    "議員名簿",
    "みらい議会＠生駒市",
  ],
  icons: {
    icon: [{ url: "/img/logo.svg", type: "image/svg+xml" }],
    apple: "/img/logo.svg",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: siteTitle,
    images: [
      {
        url: "/ogp-image",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "みらい議会＠生駒市のイメージ画像（AIが生成した画像です）",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/ogp-image"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d4d33",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <a href="#main" className="skip-link">
          本文へスキップ
        </a>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href={routes.home()} className="site-title">
              <Image src="/img/logo.svg" alt="" width={32} height={32} />
              <span>みらい議会＠生駒市</span>
            </Link>
            <nav aria-label="サイト内メニュー" className="site-nav">
              <ul>
                <li>
                  <Link href={routes.home()}>トップ（会期ごとの記録）</Link>
                </li>
                <li>
                  <Link href={routes.members()}>議員名簿</Link>
                </li>
                <li>
                  <Link href={routes.about()}>このサイトについて</Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main" className="site-main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <Disclaimer />
            <nav aria-label="フッターメニュー">
              <ul>
                <li>
                  <Link href={routes.about()}>このサイトについて</Link>
                </li>
                <li>
                  <Link href={routes.terms()}>利用規約</Link>
                </li>
                <li>
                  <Link href={routes.privacy()}>プライバシーポリシー</Link>
                </li>
                <li>
                  <Link href={routes.members()}>議員名簿</Link>
                </li>
              </ul>
            </nav>
            <p className="note">
              本サイトは、生駒市議会の公式資料（議案一覧・議決結果・一般質問通告書・議会報『いこま市議会のうごき』・議員名簿など）に基づいて作成しています。未公表の採決結果や質疑は推測で書いていません。誤りを見つけた場合は
              <ExternalLink href={GITHUB_ISSUES}>
                本サイトのリポジトリのIssues（誤り報告）
              </ExternalLink>
              へお知らせください。
            </p>
            <p className="note">
              最終更新日：
              <time dateTime={LAST_UPDATED_DATE}>
                {formatDate(LAST_UPDATED_DATE)}
              </time>
              ／次回更新予定日：
              <time dateTime={NEXT_UPDATE_DATE}>
                {formatDate(NEXT_UPDATE_DATE)}
              </time>
              （毎週、公式サイトを確認して更新します）
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
