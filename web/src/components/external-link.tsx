import { ExternalLink as ExternalLinkIcon, FileText } from "lucide-react";
import { externalLinkSuffix, isPdfUrl } from "@/lib/format";

/**
 * 公式資料などへの外部リンク。
 * リンク文言だけで行き先が分かるよう、呼び出し側で具体的な文言を渡すこと。
 * PDFかどうか・外部リンクであることを文言とアイコンと aria-label で明示する。
 */
export function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: string;
  className?: string;
}) {
  const suffix = externalLinkSuffix(href);
  const Icon = isPdfUrl(href) ? FileText : ExternalLinkIcon;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className ?? "ext-link"}
      aria-label={`${children}${suffix}。新しいタブで開きます`}
    >
      <span>
        {children}
        {suffix}
      </span>
      <Icon aria-hidden="true" focusable="false" size={16} />
    </a>
  );
}
