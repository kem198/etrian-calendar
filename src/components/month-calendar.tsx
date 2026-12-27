"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { memo, useState, type CSSProperties } from "react";
import {
  monthCells,
  toSolarDate,
  type CalendarCell,
} from "@/components/calendar-cells";
import { BasisSwitch } from "@/components/basis-switch";
import { EtrianMonthName } from "@/components/etrian-month-name";
import {
  etrianThemeSectionStyle,
  useEtrianTheme,
} from "@/components/use-etrian-theme";
import { YearMonthJumpDialog } from "@/components/year-month-jump-dialog";
import { Button } from "@/components/button";
import {
  anchorAfterDateChange,
  displayMonthForAnchor,
  etrianMonthTextColor,
  etrianMonthName,
  etrianMonthTheme,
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
        "relative flex h-[56px] flex-col items-center justify-center gap-0.5 rounded-md py-1.5 transition-colors duration-150 ease-out sm:h-[60px] md:h-[72px]",
        // 今日セルは月の薄いホバー地で強調が上書きされないよう、ホバーも強調色の濃い方にする
        !isToday && "etrian-cell-hover",
        // 今日の強調は淡い地色と太字だけにし、枠や影や下バーは付けない。
        // 今日の強調は今日の月のテーマ色に揃える
        isToday &&
          "bg-(--etrian-pale-color)/50 font-bold text-(--etrian-deep-color) hover:bg-(--etrian-pale-color)/60",
      )}
      style={
        isToday
          ? undefined
          : ({ "--etrian-cell-hover": cell.hoverBackground } as CSSProperties)
      }
    >
      <span
        // 今日は親の強調色を効かせるため、月色を直接当てない
        style={isToday ? undefined : { color: cell.primaryColor }}
        className={cn(
          // 鬼乎ノ日のセルは月名が主表示になるため、折り返さない大きさにする
          cell.primaryLabel.length > 2 &&
            "text-[12px] leading-tight whitespace-nowrap md:text-[13px]",
          !cell.isAdjacentMonth && "font-medium",
          isToday && "font-bold",
        )}
      >
        {cell.primaryLabel}
      </span>
      <span
        style={{ color: cell.secondaryColor ?? "var(--muted-foreground)" }}
        className="flex min-h-[25px] flex-col items-center justify-center text-[10px] leading-tight font-normal md:min-h-[28px] md:text-[11px]"
      >
        {cell.secondaryLines.length === 1 &&
        cell.secondaryLines[0] === cell.secondaryLabel ? (
          <span className="whitespace-nowrap">{cell.secondaryLabel}</span>
        ) : (
          <>
            <span className="sr-only">{cell.secondaryLabel}</span>
            {cell.secondaryLines.map((line) => (
              <span key={line} aria-hidden="true" className="whitespace-nowrap">
                {line}
              </span>
            ))}
          </>
        )}
      </span>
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
    <div className="grid grid-cols-7 gap-1 text-center text-[15px] md:gap-1.5 md:text-base">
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
 * - 世界樹暦基準では、月名にルビと月色を付ける。
 * - 選ぶと年月を指定して移動するダイアログが開く。開ける印の「∨」は、さりげなく常時付ける。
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
  // 世界樹暦の月 (その月を主に占める月) を使う。鬼乎ノ日の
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
        className="group flex h-[44px] cursor-pointer items-end justify-center gap-[0.25em] pb-[14px] focus-visible:rounded-lg focus-visible:ring-3 focus-visible:ring-sky-600/40 focus-visible:outline-none sm:pb-[11px] md:h-[48px] md:pb-[12px]"
        onClick={onSelect}
      >
        {basis === "etrian" ? (
          <>
            <span aria-hidden="true">{year} 年</span>
            <span style={{ color: etrianMonthTextColor(month as EtrianMonth) }}>
              <EtrianMonthName month={month as EtrianMonth} />
            </span>
          </>
        ) : (
          heading
        )}
        <ChevronDown
          aria-hidden="true"
          className="size-[0.8em] -translate-y-[0.16em] opacity-50 transition-opacity duration-150 ease-out group-hover:opacity-80"
        />
      </button>
      <span
        aria-hidden="true"
        style={{ backgroundColor: etrianMonthTheme(headingMonth).darkColor }}
        className="pointer-events-none absolute inset-x-0 bottom-[6px] h-[2px] rounded-full"
      />
    </h2>
  );
}

/**
 * 月カレンダー。
 *
 * - 表示基準を太陽暦と世界樹暦で切り替えられる。
 * - 各セルに対応する暦の日付を小さく添え、今日のセルが分かるようにする。
 * - 基準日は切り替えで変えず、表示月だけを基準に応じて導出する。
 * - 前月 / 次月と「今日」で基準日を更新する。
 * - 日付が変わった時は、今日を含む月を表示していた場合だけ表示を送る。
 * - 表示基準は保存し、開いた時に復元する。
 *
 * @param props - 今日
 * @param props.today - 今日
 * @returns 月カレンダーの表示要素
 */
export const MonthCalendar = memo(function MonthCalendar({
  today,
}: {
  today: Date;
}) {
  // 表示月を決める基準日。初期値は端末の今日。カレンダーに刺したピンの役割を持つ。
  // 表示基準 (太陽暦か世界樹暦か) を切り替えても動かさず、この日を含む月を各暦で表示する。
  // 月を移動する時は、移動先の月の半ばへ置く。
  // 保存しないため、開くたび今日を含む月から始まる。
  const [anchor, setAnchor] = useState<SolarDate>(() => toSolarDate(today));

  // 太陽暦基準か世界樹暦基準か
  // MonthCalendar は今日が確定した後にマウントされるため、
  // localStorage の保存値を初期値として読んでも hydration の描画と食い違わない。
  const [basis, setBasis] = useState<CalendarBasis>(() => {
    try {
      return loadCalendarBasis(window.localStorage);
    } catch {
      // 保存先が使えない場合は初期値の太陽暦基準で表示する
      return "solar";
    }
  });

  // 年月移動ダイアログの開閉の状態
  const [jumpOpen, setJumpOpen] = useState(false);

  // 前回の今日。日付が変わったことを検知するための状態。
  const [previousToday, setPreviousToday] = useState<SolarDate>(() =>
    toSolarDate(today),
  );

  // 日付が変わったら、今日を含む月を表示していた場合だけ表示を送る。
  // effect だと旧表示が一瞬見えるため、描画中に state を調整して
  // コミット前に描き直させる
  const todaySolar = toSolarDate(today);
  if (
    previousToday.year !== todaySolar.year ||
    previousToday.month !== todaySolar.month ||
    previousToday.day !== todaySolar.day
  ) {
    setPreviousToday(todaySolar);
    setAnchor(anchorAfterDateChange(anchor, basis, previousToday, todaySolar));
  }

  // テーマは今日の世界樹暦の月に合わせる。表示を送っても色は変わらない
  const theme = etrianMonthTheme(solarToEtrian(toSolarDate(today)).month);
  useEtrianTheme(theme);

  const { year, month } = displayMonthForAnchor(anchor, basis);
  const navButtonClass = cn(
    // 矢印は幅の狭い画面では 28px にし、疑似要素でタップ領域を広げる。見出しを中央に保つため
    "relative text-(--etrian-dark-color) after:absolute after:-inset-1.5 sm:after:inset-0 [&_svg]:size-5 sm:[&_svg]:size-4",
    "[&:not(:disabled)]:hover:bg-(--etrian-pale-color)/40 [&:not(:disabled)]:hover:text-(--etrian-deep-color)",
  );

  const handleMoveMonth = (delta: number) => {
    setAnchor((previous) => moveAnchorByMonth(previous, basis, delta));
  };
  const handleMoveYear = (delta: number) => {
    // 年移動は表示中の月を保つ。太陽暦は 12 か月、世界樹暦は
    // 鬼乎ノ日を含めて 14 ページ送る
    handleMoveMonth(delta * (basis === "solar" ? 12 : 14));
  };
  const handleMoveToYearMonth = (
    targetYear: number,
    targetMonth: number | "year-end",
  ) => {
    setAnchor((previous) =>
      moveAnchorToYearMonth(previous, basis, targetYear, targetMonth),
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
      style={etrianThemeSectionStyle(theme)}
      className="flex w-full flex-col gap-4 border-t-4 bg-card px-2 py-4 sm:px-4 sm:py-5 md:px-6 md:py-6"
    >
      <div className="flex flex-col gap-4 sm:gap-5">
        <div className="flex items-center justify-center gap-2 sm:grid sm:grid-cols-[1fr_auto_1fr]">
          {/* デスクトップでも切り替えを中央に保つための左側の空き */}
          <div aria-hidden="true" className="hidden sm:block" />

          <BasisSwitch basis={basis} onChange={handleChangeBasis} />
          {/* 見出し行の左右を矢印だけにして対称に保つため、
            「今日」は切り替え行の右に文字で置く */}
          <Button
            type="button"
            variant="outline"
            className={cn(
              // PC では枠を消す。右端の枠が重く見えて全体が中央揃えに見えないため
              "border-current/25 bg-transparent px-2.5 sm:justify-self-end sm:border-transparent sm:text-[15px]",
              navButtonClass,
            )}
            onClick={handleGoToday}
          >
            今日
          </Button>
        </div>

        {/* 年月表示と年月切り替え部 */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center justify-self-start">
            <Button
              type="button"
              size="icon"
              className={cn(navButtonClass, "size-7 sm:size-9")}
              aria-label="前年"
              onClick={() => handleMoveYear(-1)}
            >
              <ChevronsLeft />
            </Button>
            <Button
              type="button"
              size="icon"
              className={cn(navButtonClass, "size-7 sm:size-9")}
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
              size="icon"
              className={cn(navButtonClass, "size-7 sm:size-9")}
              aria-label="次月"
              onClick={() => handleMoveMonth(1)}
            >
              <ChevronRight />
            </Button>
            <Button
              type="button"
              size="icon"
              className={cn(navButtonClass, "size-7 sm:size-9")}
              aria-label="翌年"
              onClick={() => handleMoveYear(1)}
            >
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>

      {/* 月のセル表示部 */}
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
});
