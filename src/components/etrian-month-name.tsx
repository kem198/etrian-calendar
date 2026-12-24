import {
  etrianMonthName,
  etrianMonthReading,
  type EtrianMonth,
} from "@/lib/calendar";

/**
 * ルビ付きの月名。
 *
 * - 「ノ月」「ノ日」まで含めた読みを、名前全体の上に振る。
 * - 読み上げが二重にならないよう、視覚表示として隠す。
 * - 呼び出し側が `aria-label` で月名の読みを保つ前提にする。
 *
 * @param props - 表示する月
 * @param props.month - 月 (1〜13 または `"year-end"`)
 * @returns ルビ付き月名の表示要素
 */
export function EtrianMonthName({
  month,
  nameClassName,
  rubyClassName = "-top-[0.68em]",
}: {
  month: EtrianMonth;
  nameClassName?: string;
  rubyClassName?: string;
}) {
  const name = etrianMonthName(month);
  return (
    <span aria-hidden="true">
      {/* ネイティブ ruby は Safari と Chromium で縦位置がずれるため、
          読みを名前の上に重ねる縦並びで間隔を固定する */}
      <span className="relative inline-block">
        <span
          className={`absolute ${rubyClassName} left-1/2 -translate-x-1/2 text-[0.4em] leading-none font-normal tracking-wide whitespace-nowrap`}
        >
          {etrianMonthReading(month)}
        </span>
        <span className={nameClassName}>{name}</span>
      </span>
    </span>
  );
}
