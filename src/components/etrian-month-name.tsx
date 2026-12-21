import {
  etrianMonthName,
  etrianMonthReading,
  type EtrianMonth,
} from "@/lib/calendar";

/**
 * ルビ付きの月名。
 *
 * - 漢字部分だけに読みを振り、「ノ月」「ノ日」には振らない。
 * - 読み上げが二重にならないよう、視覚表示として隠す。
 * - 呼び出し側が `aria-label` で月名の読みを保つ前提にする。
 *
 * @param props - 表示する月
 * @param props.month - 月 (1〜13 または `"year-end"`)
 * @returns ルビ付き月名の表示要素
 */
export function EtrianMonthName({ month }: { month: EtrianMonth }) {
  const name = etrianMonthName(month);
  // 月名は「漢字 2 文字 + ノ月 / ノ日」の形でそろっている
  const kanji = name.slice(0, 2);
  const suffix = name.slice(2);
  return (
    <span aria-hidden="true">
      {/* ネイティブ ruby は Safari と Chromium で縦位置がずれるため、
          読みを漢字の上に重ねる縦並びで間隔を固定する */}
      <span className="relative inline-block">
        <span className="absolute -top-[0.68em] left-1/2 -translate-x-1/2 text-[0.4em] leading-none font-normal tracking-wide whitespace-nowrap">
          {etrianMonthReading(month)}
        </span>
        {kanji}
      </span>
      {suffix}
    </span>
  );
}
