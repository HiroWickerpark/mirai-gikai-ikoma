"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { Button } from "@/components/ui/button";
import { formatDate, normalizeResult } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { Bill, GeneralQuestion, Session } from "@/lib/types";

interface SessionTabsProps {
  sessions: Session[];
  bills: Bill[];
  questions: GeneralQuestion[];
}

function defaultSessionIndex(sessions: Session[]): number {
  const open = sessions.findIndex((s) =>
    /(開会中|会期中|審議中)/.test(s.status)
  );
  if (open >= 0) return open;
  return Math.max(0, sessions.length - 1);
}

/**
 * 会期タブ。tablist / tab / tabpanel を関連付け、矢印キー・Home・End で移動できる。
 * aria-selected と表示中のパネルは常に一致させる（自動アクティベーション）。
 */
export function SessionTabs({ sessions, bills, questions }: SessionTabsProps) {
  const [selected, setSelected] = useState(() => defaultSessionIndex(sessions));
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusTab = (index: number) => {
    const next = (index + sessions.length) % sessions.length;
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusTab(index + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusTab(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(sessions.length - 1);
        break;
    }
  };

  if (sessions.length === 0) {
    return <p>会期データはまだ登録されていません。</p>;
  }

  return (
    <div>
      <div role="tablist" aria-label="会期の選択" className="tablist">
        {sessions.map((session, index) => (
          <Button
            key={session.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            role="tab"
            id={`tab-${session.slug}`}
            aria-selected={index === selected}
            aria-controls={`panel-${session.slug}`}
            tabIndex={index === selected ? 0 : -1}
            className={index === selected ? "tab tab-selected" : "tab"}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {session.name}
          </Button>
        ))}
      </div>

      {sessions.map((session, index) => {
        const sessionBills = bills.filter((b) => b.sessionId === session.id);
        const sessionQuestions = questions.filter(
          (q) => q.sessionId === session.id
        );
        return (
          <section
            key={session.id}
            role="tabpanel"
            id={`panel-${session.slug}`}
            aria-labelledby={`tab-${session.slug}`}
            hidden={index !== selected}
            className="tabpanel"
          >
            <h3>{session.name}</h3>
            <p className="meta">
              {session.kind ? `${session.kind}・` : ""}
              {formatDate(session.startDate)}
              {session.endDate ? `〜${formatDate(session.endDate)}` : "〜"}
              {session.status ? `・${session.status}` : ""}
            </p>
            {session.summary ? <p>{session.summary}</p> : null}
            {session.sourceUrl ? (
              <p>
                <ExternalLink href={session.sourceUrl}>
                  {`${session.name}の公式資料`}
                </ExternalLink>
              </p>
            ) : null}

            <h4>{`${session.name}の議案・報告・陳情など（全${sessionBills.length}件）`}</h4>
            {sessionBills.length === 0 ? (
              <p>この会期の議案データはまだ登録されていません。</p>
            ) : (
              <ul className="card-list">
                {sessionBills.map((bill) => (
                  <li key={bill.id} className="card">
                    <h5>
                      <Link href={routes.billDetail(bill.id)}>
                        {`${bill.number ? `${bill.number} ` : ""}${bill.title}`}
                      </Link>
                    </h5>
                    <p className="meta">
                      <span>{`区分：${bill.category || "議案"}`}</span>
                      {"　"}
                      <span>
                        {`結果：${normalizeResult(bill.result, session.status)}`}
                      </span>
                    </p>
                    {bill.summary ? <p>{bill.summary}</p> : null}
                  </li>
                ))}
              </ul>
            )}

            <h4>{`${session.name}の一般質問（議員別・全${sessionQuestions.length}件）`}</h4>
            <p className="note">
              一般質問は議員1人ごとにまとめています。会派は令和8年11月20日現在の議員名簿による表記です。質問や答弁への評価・点数付けは行っていません。未公表の内容は推測で書かず、公式資料へのリンクで確認できる形にしています。
            </p>
            {sessionQuestions.length === 0 ? (
              <p>
                {session.kind === "臨時会"
                  ? "この会期は臨時会のため、一般質問はありません。"
                  : "この会期の一般質問データはまだ登録されていません。"}
              </p>
            ) : (
              <ul className="card-list">
                {sessionQuestions.map((question) => (
                  <li key={question.id} className="card">
                    <h5>
                      {`${question.memberName}議員（${question.faction || "会派未登録"}）の${question.kind || "一般質問"}`}
                    </h5>
                    {question.themes.length > 0 ? (
                      <p className="meta">
                        {`テーマ：${question.themes.join("、")}`}
                      </p>
                    ) : null}
                    {question.summary ? <p>{question.summary}</p> : null}
                    {question.basis ? (
                      <p className="note">{`根拠資料：${question.basis}`}</p>
                    ) : null}
                    {question.sourceUrls.length > 0 ? (
                      <ul className="source-list">
                        {question.sourceUrls.map((source) => (
                          <li key={source.url}>
                            <ExternalLink href={source.url}>
                              {`${question.memberName}議員の${question.kind || "一般質問"}：${source.label}`}
                            </ExternalLink>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
