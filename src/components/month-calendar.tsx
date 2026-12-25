"use client";

import { Dialog } from "@base-ui/react/dialog";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sprout,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import {
  monthCells,
  toSolarDate,
  type CalendarCell,
} from "@/components/calendar-cells";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { Button } from "@/components/ui/button";
import {
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthDefinitions,
  etrianMonthName,
  etrianMonthTheme,
  etrianMonthBarClass,
  moveAnchorByMonth,
  moveAnchorToYearMonth,
  solarToEtrian,
  type CalendarBasis,
  type EtrianMonth,
  type SolarDate,
} from "@/lib/calendar";
import { loadCalendarBasis, saveCalendarBasis } from "@/lib/storage";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * 日付セル 1 つ分の表示。
 *
 * @param props - セルの内容と今日
 * @param props.cell - セルの内容
 * @param props.today - 今日
 * @returns セルの表示要素
 */
function CalendarCellView({
  cell,
  today,
}: {
  cell: CalendarCell;
  today: Date;
}) {
  const isToday =
    !cell.isAdjacentMonth &&
    cell.solarDate.year === today.getFullYear() &&
    cell.solarDate.month === today.getMonth() + 1 &&
    cell.solarDate.day === today.getDate();
  return (
    <div
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "relative flex h-[56px] flex-col items-center justify-center gap-0.5 rounded-md py-1.5 sm:h-[60px] md:h-[72px]",
        // 今日セルは月の薄いホバー地で強調が上書きされないよう、ホバーも強調色の濃い方にする
        !isToday && cell.hoverBackgroundClass,
        // 今日の強調は淡い地色と太字だけにし、枠や影や下バーは付けない。
        // 今日の強調は今日の月のテーマ色に揃える
        isToday &&
          "bg-(--etrian-pale-color)/50 font-bold text-(--etrian-deep-color) hover:bg-(--etrian-pale-color)/60",
      )}
    >
      <span
        className={cn(
          // 今日は親の強調色を効かせるため、月色を直接当てない
          !isToday && cell.primaryColorClass,
          // 鬼乎ノ日のセルは月名が主表示になるため、折り返さない大きさにする
          cell.primaryLabel.length > 2 &&
            "text-[12px] leading-tight whitespace-nowrap md:text-[13px]",
          !cell.isAdjacentMonth && "font-medium",
          isToday && "font-bold",
        )}
      >
        {cell.primaryLabel}
      </span>
      {cell.secondaryLines ? (
        <span
          className={cn(
            "flex min-h-[25px] flex-col items-center justify-center text-[10px] leading-tight font-normal md:min-h-[28px] md:text-[11px]",
            cell.secondaryColorClass ?? "text-muted-foreground",
          )}
        >
          {cell.secondaryLines.length === 1 &&
          cell.secondaryLines[0] === cell.secondaryLabel ? (
            <span className="whitespace-nowrap">{cell.secondaryLabel}</span>
          ) : (
            <>
              <span className="sr-only">{cell.secondaryLabel}</span>
              {cell.secondaryLines.map((line) => (
                <span
                  key={line}
                  aria-hidden="true"
                  className="whitespace-nowrap"
                >
                  {line}
                </span>
              ))}
            </>
          )}
        </span>
      ) : (
        <span
          className={cn(
            "flex min-h-[25px] items-center text-[10px] leading-tight font-normal whitespace-nowrap md:min-h-[28px] md:text-[11px]",
            cell.secondaryColorClass ?? "text-muted-foreground",
          )}
        >
          {cell.isAdjacentMonth ? (
            <>
              <span className="sr-only">{cell.secondaryLabel}</span>
              <span aria-hidden="true">
                {cell.secondaryLabel.replace(`${cell.adjacentLabel} `, "")}
              </span>
            </>
          ) : (
            cell.secondaryLabel
          )}
        </span>
      )}
    </div>
  );
}

/**
 * 1 か月分のグリッド。
 *
 * - 曜日行と 6 週分のセルを描く。
 *
 * @param props - 表示する年月と基準、今日
 * @param props.year - 表示する年
 * @param props.month - 表示する月
 * @param props.basis - 表示基準
 * @param props.today - 今日
 * @returns 月グリッドの表示要素
 */
function MonthGrid({
  year,
  month,
  basis,
  today,
}: {
  year: number;
  month: number | "year-end";
  basis: CalendarBasis;
  today: Date;
}) {
  const allCells = monthCells(year, month, basis);
  // セル間に隙間を置き、ホバー地と今日の強調地が隣同士でくっついて見えないようにする
  return (
    <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[15px] md:gap-1.5 md:text-base">
      {WEEKDAYS.map((weekday) => (
        <div
          key={weekday}
          className="pt-1 pb-2.5 text-xs text-muted-foreground md:text-[13px]"
        >
          {weekday}
        </div>
      ))}
      {allCells.map((cell) => (
        <CalendarCellView key={cell.key} cell={cell} today={today} />
      ))}
    </div>
  );
}

/**
 * 月の見出し。
 *
 * - 世界樹歴基準では、月名にルビと月色を付ける。
 * - 選ぶと年月を指定して移動するダイアログが開く。開ける印は、ホバーの無い端末だけに付ける。
 *
 * @param props - 表示する年月と基準、選んだときの処理
 * @param props.year - 表示する年
 * @param props.month - 表示する月
 * @param props.basis - 表示基準
 * @param props.onSelect - 見出しを選んだときの処理
 * @returns 見出しの表示要素
 */
function MonthHeading({
  year,
  month,
  basis,
  onSelect,
}: {
  year: number;
  month: number | "year-end";
  basis: CalendarBasis;
  onSelect: () => void;
}) {
  const heading =
    basis === "solar"
      ? `${year} 年 ${month} 月`
      : `${year} 年 ${etrianMonthName(month as EtrianMonth)}`;
  // 下バーは表示月の月色に揃える。太陽暦基準は月の半ばに対応する
  // 世界樹歴の月 (その月を主に占める月) を使う。鬼乎ノ日の
  // ページでは鬼乎色になる
  const headingMonth =
    basis === "etrian"
      ? (month as EtrianMonth)
      : solarToEtrian({ year, month: month as number, day: 15 }).month;
  return (
    <h2 className="relative text-center text-[18px] leading-[1.35] font-bold whitespace-nowrap text-sky-950 sm:text-[22px] md:text-[24px]">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${heading} 年月を指定して移動`}
        className="flex h-[44px] cursor-pointer items-end justify-center gap-[0.25em] pb-[14px] hover:underline hover:decoration-2 hover:underline-offset-4 focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-sky-600/40 focus-visible:outline-none sm:pb-[11px] md:h-[48px] md:pb-[12px]"
        onClick={onSelect}
      >
        {basis === "etrian" ? (
          <>
            <span aria-hidden="true">{year} 年</span>
            <span className={etrianMonthColorClass(month as EtrianMonth)}>
              <EtrianMonthName month={month as EtrianMonth} />
            </span>
          </>
        ) : (
          heading
        )}
        <ChevronDown
          aria-hidden="true"
          className="size-[0.8em] -translate-y-[0.16em] opacity-50 [@media(hover:hover)]:hidden"
        />
      </button>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 bottom-[6px] h-[2px] rounded-full",
          etrianMonthBarClass(headingMonth),
        )}
      />
    </h2>
  );
}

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
function YearMonthJumpDialog({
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
            <div className="px-4 pt-3 sm:px-5">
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
                  "mt-3 grid gap-1.5",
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
function BasisSwitch({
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

/**
 * 月カレンダー。
 *
 * - 表示基準を太陽暦と世界樹歴で切り替えられる。
 * - 各セルに対応する暦の日付を小さく添え、今日のセルが分かるようにする。
 * - 基準日は切り替えで変えず、表示月だけを基準に応じて導出する。
 * - 前月 / 次月と「今日」で基準日を更新する。
 * - 表示基準は保存し、開いた時に復元する。
 *
 * @returns 月カレンダーの表示要素
 */
export function MonthCalendar() {
  const [today, setToday] = useState<Date | null>(null);
  const [anchor, setAnchor] = useState<SolarDate | null>(null);
  const [basis, setBasis] = useState<CalendarBasis | null>(null);
  const [jumpOpen, setJumpOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setToday(now);
      // 基準日の初期値は端末の今日。表示月は保存せず開くたび今日から始める
      setAnchor((previous) => previous ?? toSolarDate(now));
      // 保存された表示基準はブラウザでしか読めないため、サーバーと
      // hydration の描画では未確定のままプレースホルダーを出し、
      // マウント後に今日・基準日と同じタイミングで確定させる。
      // 初期値の太陽暦基準が一瞬見えることもない
      setBasis((previous) => {
        if (previous !== null) return previous;
        try {
          return loadCalendarBasis(window.localStorage);
        } catch {
          // 保存先が使えない場合は初期値の太陽暦基準で表示する
          return "solar";
        }
      });
    };
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  // テーマは今日の世界樹歴の月に合わせる。表示を送っても色は変わらない
  const themeMonth =
    today === null ? null : solarToEtrian(toSolarDate(today)).month;
  const theme = themeMonth === null ? null : etrianMonthTheme(themeMonth);
  useEffect(() => {
    if (theme === null) {
      return;
    }
    // テーマ変数はページ全体で使うため、html 要素に置いて継承させる
    const page = document.documentElement;
    page.style.setProperty("--etrian-page-background", theme.pageBackground);
    page.style.setProperty("--etrian-grid-color", theme.gridColor);
    page.style.setProperty("--etrian-dark-color", theme.darkColor);
    page.style.setProperty("--etrian-deep-color", theme.deepColor);
    page.style.setProperty("--etrian-pale-color", theme.paleColor);
    page.style.setProperty("--etrian-header-top", theme.headerTop);
    page.style.setProperty("--etrian-header-middle", theme.headerMiddle);
    page.style.setProperty("--etrian-header-bottom", theme.headerBottom);
    page.style.setProperty("--etrian-header-text-top", theme.headerTextTop);
    page.style.setProperty(
      "--etrian-header-text-middle",
      theme.headerTextMiddle,
    );
    page.style.setProperty(
      "--etrian-header-text-bottom",
      theme.headerTextBottom,
    );
    return () => {
      page.style.removeProperty("--etrian-page-background");
      page.style.removeProperty("--etrian-grid-color");
      page.style.removeProperty("--etrian-dark-color");
      page.style.removeProperty("--etrian-deep-color");
      page.style.removeProperty("--etrian-pale-color");
      page.style.removeProperty("--etrian-header-top");
      page.style.removeProperty("--etrian-header-middle");
      page.style.removeProperty("--etrian-header-bottom");
      page.style.removeProperty("--etrian-header-text-top");
      page.style.removeProperty("--etrian-header-text-middle");
      page.style.removeProperty("--etrian-header-text-bottom");
    };
  }, [theme]);

  if (today === null || anchor === null || basis === null || theme === null) {
    return (
      <div
        aria-hidden="true"
        className="min-h-[33.875rem] w-full border-t-4 border-sky-200 bg-card sm:min-h-[36.375rem] md:min-h-[42rem]"
      />
    );
  }

  const { year, month } = displayMonthForAnchor(anchor, basis);
  const navButtonClass = cn(
    // 矢印の見た目は 36px のまま、スマホでは疑似要素でタップ領域を広げる
    "relative cursor-pointer text-(--etrian-dark-color) after:absolute after:-inset-1.5 [&_svg]:size-5 sm:after:inset-0 sm:[&_svg]:size-4",
    "[&:not(:disabled)]:hover:bg-(--etrian-pale-color)/40 [&:not(:disabled)]:hover:text-(--etrian-deep-color)",
  );

  const handleMoveMonth = (delta: number) => {
    setAnchor((previous) =>
      previous === null ? previous : moveAnchorByMonth(previous, basis, delta),
    );
  };
  const handleMoveYear = (delta: number) => {
    // 年移動は表示中の月を保つ。太陽暦は 12 か月、世界樹歴は
    // 鬼乎ノ日を含めて 14 ページ送る
    handleMoveMonth(delta * (basis === "solar" ? 12 : 14));
  };
  const handleMoveToYearMonth = (
    targetYear: number,
    targetMonth: number | "year-end",
  ) => {
    setAnchor((previous) =>
      previous === null
        ? previous
        : moveAnchorToYearMonth(previous, basis, targetYear, targetMonth),
    );
  };
  const handleGoToday = () => {
    setAnchor(toSolarDate(today));
  };
  const handleChangeBasis = (nextBasis: CalendarBasis) => {
    setBasis(nextBasis);
    try {
      saveCalendarBasis(window.localStorage, nextBasis);
    } catch {
      // 保存できなくても表示の切り替え自体は止めない
    }
  };

  return (
    <section
      aria-label="月カレンダー"
      style={
        {
          "--etrian-dark-color": theme.darkColor,
          "--etrian-deep-color": theme.deepColor,
          "--etrian-pale-color": theme.paleColor,
          borderColor: theme.darkColor,
        } as CSSProperties
      }
      className="w-full border-t-4 bg-card px-2 py-4 sm:px-4 sm:py-5 md:px-6 md:py-6"
    >
      <div className="mb-4 flex items-center justify-center gap-2 sm:mb-5 sm:grid sm:grid-cols-[1fr_auto_1fr]">
        {/* デスクトップでも切り替えを中央に保つための左側の空き */}
        <div aria-hidden="true" className="hidden sm:block" />
        <BasisSwitch basis={basis} onChange={handleChangeBasis} />
        {/* 見出し行の左右を矢印だけにして対称に保つため、
            「今日」は切り替え行の右に文字で置く */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            // PC では枠を消す。右端の枠が重く見えて全体が中央揃えに見えないため
            "h-9 shrink-0 rounded-full border border-current/25 px-2.5 text-sm font-bold sm:border-transparent sm:justify-self-end sm:text-[15px]",
            navButtonClass,
          )}
          onClick={handleGoToday}
        >
          今日
        </Button>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center justify-self-start">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={navButtonClass}
            aria-label="前年"
            onClick={() => handleMoveYear(-1)}
          >
            <ChevronsLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={navButtonClass}
            aria-label="前月"
            onClick={() => handleMoveMonth(-1)}
          >
            <ChevronLeft />
          </Button>
        </div>
        <MonthHeading
          year={year}
          month={month}
          basis={basis}
          onSelect={() => setJumpOpen(true)}
        />
        <div className="flex items-center justify-self-end">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={navButtonClass}
            aria-label="次月"
            onClick={() => handleMoveMonth(1)}
          >
            <ChevronRight />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={navButtonClass}
            aria-label="翌年"
            onClick={() => handleMoveYear(1)}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
      <MonthGrid year={year} month={month} basis={basis} today={today} />
      <YearMonthJumpDialog
        year={year}
        month={month}
        basis={basis}
        open={jumpOpen}
        onOpenChange={setJumpOpen}
        onMove={handleMoveToYearMonth}
      />
    </section>
  );
}
