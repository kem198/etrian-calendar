import type { Metadata } from "next";
import Link from "next/link";
import {
  etrianMonthColorClass,
  etrianMonthDefinitions,
  etrianToSolar,
  formatEtrianDate,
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
    return { etrian, solar: etrianToSolar(etrian) };
  }),
);

/**
 * 太陽暦と世界樹歴の対応表ページ。
 *
 * - 通常年の 365 日分を、1 行 1 日で並べる。
 *
 * @returns ページの表示要素
 */
export default function TablePage() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center px-3 py-6 sm:px-4">
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-sky-200 bg-white px-4 py-5 shadow-[0_18px_40px_rgba(3,47,86,0.18)] sm:px-6">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm">
            <Link href="/" className={linkClass}>
              冒険者の暦へ戻る
            </Link>
          </p>
          <h1 className="text-xl font-bold text-sky-950">
            太陽暦と世界樹歴の対応表
          </h1>
          <p className="text-[13px] leading-relaxed text-slate-500">
            太陽暦との対応は公式情報ではなく、この置き方での対応です。
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px] tabular-nums lg:text-sm">
            <thead>
              <tr className="border-b border-sky-200 text-slate-500">
                <th
                  scope="col"
                  className="sticky top-0 w-12 bg-white py-1.5 pr-4 font-medium"
                >
                  #
                </th>
                <th
                  scope="col"
                  className="sticky top-0 bg-white py-1.5 pr-4 font-medium"
                >
                  世界樹歴
                </th>
                <th
                  scope="col"
                  className="sticky top-0 bg-white py-1.5 font-medium"
                >
                  太陽暦
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ etrian, solar }, index) => (
                <tr
                  key={index + 1}
                  className="border-b border-sky-100 last:border-b-0"
                >
                  <td className="py-1.5 pr-4 whitespace-nowrap text-slate-400">
                    {index + 1}
                  </td>
                  <th
                    scope="row"
                    className={cn(
                      "py-1.5 pr-4 font-bold whitespace-nowrap",
                      etrianMonthColorClass(etrian.month),
                    )}
                  >
                    {formatEtrianDate(etrian)}
                  </th>
                  <td className="py-1.5 whitespace-nowrap text-slate-700">
                    {solar.month} 月 {solar.day} 日
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[13px] leading-relaxed text-slate-500">
          閏年は 2 月 28 日と 2 月 29 日の両方が天牛ノ月 3 日に対応し、3 月 1
          日は天牛ノ月 4 日です。以降の対応は通常年と同じです。
        </p>
      </div>
    </main>
  );
}
