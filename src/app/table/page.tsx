import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  etrianMonthColorClass,
  etrianMonthDefinitions,
  etrianToSolar,
  formatEtrianDate,
  type EtrianDate,
  type SolarDate,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "太陽暦と世界樹歴の対応表 | 冒険者の暦",
  description: "1 年 365 日分の太陽暦と世界樹歴の対応表です。",
};

const linkClass =
  "text-sky-800 underline decoration-sky-300 underline-offset-4 transition-colors duration-150 ease-out hover:text-sky-950 hover:decoration-sky-600";

// 通常年の対応を示すため、閏年でない年で 365 日分を生成する
const ROWS = etrianMonthDefinitions().flatMap((definition) =>
  Array.from({ length: definition.days }, (_, index) => {
    const etrian = {
      year: 2025,
      month: definition.month,
      day: index + 1,
    };
    return {
      etrian,
      solar: etrianToSolar(etrian),
      reading: definition.reading,
      englishName: definition.englishName,
    };
  }),
);

/**
 * 対応表の見出しセル。
 *
 * - スクロールしても見出しが残るよう、上端に貼り付ける。下罫線は `border-collapse` では追従しないため、内側の影で描く。
 *
 * @param props - 見出しセルの表示内容と追加のクラス名
 * @param props.children - 見出しの文言
 * @param props.className - 列ごとの余白や揃え
 * @returns 見出しセルの表示要素
 */
function TableHeaderCell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={cn(
        "sticky top-0 bg-white py-1.5 font-medium shadow-[inset_0_-1px_0_#bae6fd]",
        className,
      )}
    >
      {children}
    </th>
  );
}

/**
 * 対応表の 1 行分。
 *
 * @param props - 行の通し番号と、対応する世界樹歴・太陽暦の日付
 * @param props.index - 1 から始まる通し番号
 * @param props.etrian - 世界樹歴の日付
 * @param props.solar - 対応する太陽暦の日付
 * @param props.reading - 月の読み
 * @param props.englishName - 月の英名
 * @returns 行の表示要素
 */
function CorrespondenceRow({
  index,
  etrian,
  solar,
  reading,
  englishName,
}: {
  index: number;
  etrian: EtrianDate;
  solar: SolarDate;
  reading: string;
  englishName: string;
}) {
  return (
    <tr className="border-b border-sky-100 last:border-b-0">
      <td className="py-1.5 pr-1.5 text-right whitespace-nowrap text-slate-400">
        {index}
      </td>
      {/* 1 桁の月・日は数字 1 桁分の余白で埋め、スラッシュの位置を揃える。
          インラインのまま分けることで、ページ内検索で「1/1」が当たる */}
      <td className="py-1.5 pr-3 text-right whitespace-nowrap text-slate-700">
        <span className={solar.month < 10 ? "pl-[1ch]" : undefined}>
          {solar.month}
        </span>
        /
        <span className={solar.day < 10 ? "pl-[1ch]" : undefined}>
          {solar.day}
        </span>
      </td>
      <th
        scope="row"
        className={cn(
          "py-1.5 pr-1.5 font-bold whitespace-nowrap",
          etrianMonthColorClass(etrian.month),
        )}
      >
        {formatEtrianDate(etrian)}
      </th>
      <td className="py-1.5 pr-1.5 text-slate-600">{reading}</td>
      <td className="py-1.5 text-slate-600">{englishName}</td>
    </tr>
  );
}

/**
 * 太陽暦と世界樹歴の対応表。
 *
 * - 通常年の 365 日分を、1 行 1 日で並べる。
 *
 * @returns 表の表示要素
 */
function CorrespondenceTable() {
  return (
    <table className="w-full border-collapse text-left text-[11px] tabular-nums sm:text-[13px] lg:text-sm">
      <thead>
        <tr className="text-slate-500">
          <TableHeaderCell className="pr-1.5 text-right whitespace-nowrap">
            #
          </TableHeaderCell>
          <TableHeaderCell className="pr-3 text-right whitespace-nowrap">
            太陽暦
          </TableHeaderCell>
          <TableHeaderCell className="pr-1.5">世界樹歴</TableHeaderCell>
          <TableHeaderCell className="pr-1.5">読み</TableHeaderCell>
          <TableHeaderCell>英名</TableHeaderCell>
        </tr>
      </thead>
      <tbody>
        {ROWS.map(({ etrian, solar, reading, englishName }, index) => (
          <CorrespondenceRow
            key={index + 1}
            index={index + 1}
            etrian={etrian}
            solar={solar}
            reading={reading}
            englishName={englishName}
          />
        ))}
      </tbody>
    </table>
  );
}

/**
 * 太陽暦と世界樹歴の対応表ページ。
 *
 * @returns ページの表示要素
 */
export default function TablePage() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center px-3 py-6 sm:px-4">
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-sky-200 bg-white px-3 py-5 shadow-[0_18px_40px_rgba(3,47,86,0.18)] sm:px-6">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm">
            <Link href="/" className={linkClass}>
              トップへ戻る
            </Link>
          </p>
          <h1 className="text-xl font-bold text-sky-950">対応表</h1>
          <p className="text-[13px] leading-relaxed text-slate-500">
            太陽暦との対応は公式の定めではなく、本アプリでの対応付けです。
          </p>
        </div>

        <CorrespondenceTable />

        <p className="text-sm">
          <Link href="/" className={linkClass}>
            トップへ戻る
          </Link>
        </p>
      </div>
    </main>
  );
}
