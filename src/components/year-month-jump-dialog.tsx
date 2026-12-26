"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useState } from "react";
import { etrianMonthDefinitions, type CalendarBasis } from "@/lib/calendar";
import { cn } from "@/lib/utils";

/** 年月を指定して移動できる年の範囲。 */
const JUMP_YEAR_MIN = 1900;
const JUMP_YEAR_MAX = 2100;
const JUMP_YEARS = Array.from(
  { length: JUMP_YEAR_MAX - JUMP_YEAR_MIN + 1 },
  (_, index) => JUMP_YEAR_MIN + index,
);

/**
 * 年を移動先に選べる範囲へ寄せる。
 *
 * @param year - 表示中の年
 * @returns 範囲内へ寄せた年
 */
function clampJumpYear(year: number): number {
  return Math.min(JUMP_YEAR_MAX, Math.max(JUMP_YEAR_MIN, year));
}

/**
 * 年月を指定して移動するダイアログ。
 *
 * - 開くたび、表示中の年月を初期値にする。閉じると指定は捨てる。
 * - 世界樹歴基準では鬼乎ノ日も移動先に選べる。
 * - 年は 1900〜2100 年から選ぶ。表示中の年が範囲外のときは、近い端を初期値にする。
 *
 * @param props - 表示中の年月と基準、開閉状態と移動時の処理
 * @param props.year - 表示中の年
 * @param props.month - 表示中の月
 * @param props.basis - 表示基準
 * @param props.open - 開いているかどうか
 * @param props.onOpenChange - 開閉が変わったときの処理
 * @param props.onMove - 移動先の年月が決まったときの処理
 * @returns ダイアログの表示要素
 */
export function YearMonthJumpDialog({
  year,
  month,
  basis,
  open,
  onOpenChange,
  onMove,
}: {
  year: number;
  month: number | "year-end";
  basis: CalendarBasis;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMove: (year: number, month: number | "year-end") => void;
}) {
  const [draftYear, setDraftYear] = useState(clampJumpYear(year));
  const [draftMonth, setDraftMonth] = useState<number | "year-end">(month);

  // 開くたびに表示中の年月へ戻す。前回の指定を持ち越さない
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraftYear(clampJumpYear(year));
      setDraftMonth(month);
    }
  }

  const monthOptions: readonly {
    value: number | "year-end";
    label: string;
  }[] =
    basis === "solar"
      ? Array.from({ length: 12 }, (_, index) => ({
          value: index + 1,
          label: `${index + 1} 月`,
        }))
      : etrianMonthDefinitions().map((definition) => ({
          value: definition.month,
          label: definition.name,
        }));

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-sky-950/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-[0_18px_40px_rgba(3,47,86,0.28)] transition-[scale,opacity] duration-150 ease-out outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onMove(draftYear, draftMonth);
              onOpenChange(false);
            }}
          >
            <div className="flex items-center justify-between px-4 pt-4 sm:px-5">
              <Dialog.Title className="text-base font-bold text-sky-950">
                移動先の年月
              </Dialog.Title>
              <Dialog.Close
                aria-label="閉じる"
                className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-sky-950/60 outline-none hover:bg-sky-100 hover:text-sky-950 focus-visible:ring-3 focus-visible:ring-sky-600/40"
              >
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className="flex flex-col gap-3 px-4 pt-3 sm:px-5">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="jump-year"
                  className="text-sm font-bold text-sky-950"
                >
                  年
                </label>
                <select
                  id="jump-year"
                  value={draftYear}
                  onChange={(event) => setDraftYear(Number(event.target.value))}
                  className="cursor-pointer rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-base text-sky-950 outline-none focus:border-sky-600 focus:ring-3 focus:ring-sky-600/30"
                >
                  {JUMP_YEARS.map((jumpYear) => (
                    <option key={jumpYear} value={jumpYear}>
                      {jumpYear} 年
                    </option>
                  ))}
                </select>
              </div>
              <div
                className={cn(
                  "grid gap-1.5",
                  basis === "solar" ? "grid-cols-4" : "grid-cols-3",
                )}
              >
                {monthOptions.map((option) => {
                  const selected = option.value === draftMonth;
                  return (
                    <button
                      key={String(option.value)}
                      type="button"
                      aria-pressed={selected}
                      className={cn(
                        "cursor-pointer rounded-lg px-1 py-2 text-sm whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-sky-600/40",
                        selected
                          ? "bg-sky-900 font-bold text-white"
                          : "border border-sky-200 text-sky-950 hover:bg-sky-100",
                      )}
                      onClick={() => setDraftMonth(option.value)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-2 px-4 py-4 sm:px-5">
              <Dialog.Close className="cursor-pointer rounded-full px-3.5 py-2 text-sm font-bold text-sky-950 outline-none hover:bg-sky-100 focus-visible:ring-3 focus-visible:ring-sky-600/40">
                キャンセル
              </Dialog.Close>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-sky-900 px-4 py-2 text-sm font-bold text-white outline-none hover:bg-sky-800 focus-visible:ring-3 focus-visible:ring-sky-600/40"
              >
                移動
              </button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
