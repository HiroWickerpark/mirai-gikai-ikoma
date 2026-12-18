import type { ButtonHTMLAttributes, Ref } from "react";

/** ボタンはこのコンポーネント経由で使う（素の button タグ直書き禁止） */
export function Button({
  ref,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>;
}) {
  return <button type="button" ref={ref} {...props} />;
}
