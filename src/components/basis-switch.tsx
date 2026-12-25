import { Sprout, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CalendarBasis } from "@/lib/calendar";
import { cn } from "@/lib/utils";

/**
 * 表示基準の切り替え。
 *
 * - 濃い紺の包みの中で、選択中だけ明るい面が移動するセグメント型にする。
 * - 未選択は面なしで、`muted` 文字にする。
 * - ホバーは未選択側だけ薄い面を出し、選択面とは隙間を空けて、くっついて見えないようにする。
 * - 大きさは両状態で固定して、押したときに動かないようにする。
 *
 * @param props - 現在の基準と切り替え時の処理
 * @param props.basis - 現在の表示基準
 * @param props.onChange - 基準を切り替えたときの処理
 * @returns 切り替えボタンの表示要素
 */
export function BasisSwitch({
  basis,
  onChange,
}: {
  basis: CalendarBasis;
  onChange: (nextBasis: CalendarBasis) => void;
}) {
  const buttonClass = (selected: boolean) =>
    cn(
      "relative z-10 h-9 min-w-0 flex-1 cursor-pointer rounded-full bg-transparent px-3 text-sm font-bold active:not-aria-[haspopup]:translate-y-0 sm:px-5 sm:text-[15px]",
      selected
        ? "text-(--etrian-deep-color) [&:not(:disabled)]:hover:bg-transparent [&:not(:disabled)]:hover:text-(--etrian-deep-color)"
        : "text-(--etrian-pale-color)/70 [&:not(:disabled)]:hover:bg-white/[0.07] [&:not(:disabled)]:hover:text-(--etrian-pale-color)",
    );
  return (
    <div
      role="group"
      aria-label="表示基準"
      // トグルとして包み全体を押せるようにし、選択中の側や
      // 余白を押しても反対側へ切り替える
      onClick={() => onChange(basis === "solar" ? "etrian" : "solar")}
      className={cn(
        "relative flex w-[15rem] max-w-full min-w-0 cursor-pointer justify-center gap-1 rounded-full bg-(--etrian-deep-color) p-0.5 shadow-sm sm:w-[18rem] sm:p-1",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0.5 left-0.5 w-[116px] rounded-full bg-(--etrian-pale-color) transition-transform duration-200 motion-reduce:transition-none sm:inset-y-1 sm:left-1 sm:w-[138px]",
          basis === "etrian"
            ? "translate-x-[120px] sm:translate-x-[142px]"
            : "translate-x-0",
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={buttonClass(basis === "solar")}
        aria-pressed={basis === "solar"}
      >
        <Sun aria-hidden="true" className="size-4" />
        太陽暦
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={buttonClass(basis === "etrian")}
        aria-pressed={basis === "etrian"}
      >
        <Sprout aria-hidden="true" className="size-4" />
        世界樹歴
      </Button>
    </div>
  );
}
