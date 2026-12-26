import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** 共通ボタンの見た目の種類。 */
type ButtonVariant = "primary" | "ghost" | "outline" | "link";

/** 共通ボタンの大きさ。通常は高さ 36px、アイコンは 36px 四方。 */
type ButtonSize = "default" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-sky-900 text-white hover:bg-sky-800",
  ghost: "text-sky-950 hover:bg-sky-100",
  outline: "border-sky-200 bg-white text-sky-950 hover:bg-sky-100",
  link: "h-auto justify-start px-0 font-normal text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-950 hover:decoration-sky-600 active:translate-y-0",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "h-9 px-4",
  icon: "size-9",
};

/**
 * 共通ボタンのクラス名。
 *
 * - 角丸、高さ、ホバーの遷移、フォーカス、押下時の動きをここで揃える。
 * - `Dialog.Close` のように素のボタンでない要素へも、同じ見た目を渡せる。
 *
 * @param options - 見た目の種類、大きさ、追加のクラス名
 * @param options.variant - 見た目の種類
 * @param options.size - 大きさ
 * @param options.className - 追加のクラス名。競合する指定は後勝ちになる
 * @returns ボタンのクラス名
 */
export function buttonClassName({
  variant = "ghost",
  size = "default",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-transparent text-sm font-bold whitespace-nowrap outline-none transition-[color,background-color,border-color,transform] duration-150 ease-out select-none focus-visible:ring-3 focus-visible:ring-sky-600/40 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    sizeClasses[size],
    variantClasses[variant],
    className,
  );
}

/**
 * 共通ボタン。
 *
 * @param props - ボタンの props
 * @param props.variant - 見た目の種類
 * @param props.size - 大きさ
 * @param props.className - 追加のクラス名
 * @returns ボタンの表示要素
 */
export function Button({
  variant = "ghost",
  size = "default",
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...rest}
    />
  );
}
