import Link from "next/link";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <>
      <h1>ページが見つかりません</h1>
      <p>お探しのページは存在しないか、移動した可能性があります。</p>
      <p>
        <Link href={routes.home()}>トップ（会期ごとの記録）へ戻る</Link>
      </p>
    </>
  );
}
