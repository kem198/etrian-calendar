"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Info, X } from "lucide-react";
import type { ReactNode } from "react";
import { etrianMonthColorClass, etrianMonthDefinitions } from "@/lib/calendar";
import { CHANGELOG } from "@/lib/changelog";
import { cn } from "@/lib/utils";

const linkClass =
  "text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-950 hover:decoration-sky-600";

// 目次と節で同じ識別子と見出しを使う
const HELP_SECTIONS = [
  { id: "help-about", title: "このアプリは何？" },
  { id: "help-calendar", title: "世界樹歴とは" },
  { id: "help-privacy", title: "情報の取り扱い" },
  { id: "help-inspiration", title: "インスピレーション元" },
  { id: "help-references", title: "参考文献" },
  { id: "help-terms", title: "利用規約" },
  { id: "help-changelog", title: "更新履歴" },
] as const;

/**
 * 「このアプリについて」内の節。
 *
 * - 見出しと本文の間隔をそろえる。
 *
 * @param props - 節の識別子、見出し、本文
 * @param props.id - 目次から飛ぶための節の識別子
 * @param props.title - 節の見出し
 * @param props.children - 節の本文
 * @returns 節の表示要素
 */
function HelpSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mt-6 scroll-mt-1">
      <h3 className="border-b border-sky-200 pb-1.5 text-base font-bold text-sky-950">
        {title}
      </h3>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-700">
        {children}
      </div>
    </section>
  );
}

/**
 * 更新履歴の 1 版分の表示。
 *
 * @param props - 版の情報
 * @param props.release - バージョン、日付、変更点
 * @returns 版の表示要素
 */
function ChangelogRelease({
  release,
}: {
  release: (typeof CHANGELOG)[number];
}) {
  return (
    <div>
      <div className="font-mono">
        {release.version}
        <span className="text-slate-500">
          {" | "}
          {release.date}
        </span>
      </div>
      <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
        {release.changes.map((change) => (
          <li key={change}>{change}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 「このアプリについて」を開くリンクと、確定済み文面を表示するモーダル。
 *
 * - URL ルーティングは持たず、カレンダーの状態を保ったまま重ねて開く。
 * - フォーカスの閉じ込めと `Escape` での終了は、Base UI の `Dialog` に任せる。
 *
 * @returns 「このアプリについて」の表示要素
 */
export function HelpDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm text-sky-950/70 underline-offset-4 outline-none hover:text-sky-950 hover:underline focus-visible:ring-3 focus-visible:ring-sky-600/40">
        <Info aria-hidden="true" className="size-4 translate-y-px" />
        このアプリについて
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-sky-950/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-[0_18px_40px_rgba(3,47,86,0.28)] transition-[scale,opacity] duration-150 ease-out outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
          <div className="flex shrink-0 items-center justify-between border-b border-sky-100 px-5 py-3 sm:px-6">
            <Dialog.Title className="flex items-center gap-1.5 text-lg font-bold text-sky-950">
              <Info aria-hidden="true" className="size-5 translate-y-px" />
              このアプリについて
            </Dialog.Title>
            <Dialog.Close
              aria-label="閉じる"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-slate-600 outline-none hover:bg-sky-50 hover:text-sky-950 focus-visible:ring-3 focus-visible:ring-sky-600/40"
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto px-5 py-5 motion-safe:scroll-smooth sm:px-6">
            <nav aria-label="目次" className="rounded-xl bg-sky-50 px-4 py-3">
              <p className="text-xs font-bold tracking-wide text-sky-900">
                目次
              </p>
              <ul className="mt-1.5 space-y-1 text-sm">
                {HELP_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      className={cn(linkClass, "cursor-pointer")}
                      onClick={() =>
                        document
                          .getElementById(section.id)
                          ?.scrollIntoView({ block: "start" })
                      }
                    >
                      {section.title}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <HelpSection id="help-about" title="このアプリは何？">
              <p>
                「冒険者の暦」は、世界樹の迷宮シリーズの暦 (以下、世界樹歴)
                と太陽暦を相互に確認できるウェブアプリです。
              </p>
            </HelpSection>

            <HelpSection id="help-calendar" title="世界樹歴とは">
              <p>
                世界樹歴は、1 年 365 日を「28 日 × 13 か月」と大晦日の 1
                日で区切る暦です。
              </p>
              <p>
                太陽暦の 1 月 1 日が皇帝ノ月 1 日に、大晦日の 12 月 31
                日が鬼乎ノ日に対応します。
              </p>
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-sky-200 text-slate-500">
                    <th scope="col" className="py-1.5 pr-2 font-medium">
                      名前
                    </th>
                    <th scope="col" className="py-1.5 pr-2 font-medium">
                      読み
                    </th>
                    <th scope="col" className="py-1.5 pr-2 font-medium">
                      英名
                    </th>
                    <th
                      scope="col"
                      className="py-1.5 text-right font-medium whitespace-nowrap"
                    >
                      日数
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {etrianMonthDefinitions().map((definition) => (
                    <tr
                      key={definition.month}
                      className="border-b border-sky-100 last:border-b-0"
                    >
                      <th
                        scope="row"
                        className={cn(
                          "py-1.5 pr-2 font-bold whitespace-nowrap",
                          etrianMonthColorClass(definition.month),
                        )}
                      >
                        {definition.name}
                      </th>
                      <td className="py-1.5 pr-2 whitespace-nowrap">
                        {definition.reading}
                      </td>
                      <td className="py-1.5 pr-2">{definition.englishName}</td>
                      <td className="py-1.5 text-right whitespace-nowrap">
                        {definition.days} 日
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="pt-2">
                <h4 className="font-bold text-sky-800">鬼乎ノ日の扱い</h4>
                <p className="mt-1.5">
                  鬼乎ノ日は、どの月にも属さない大晦日の特別な日です。当日は、カレンダーが特別な色で表示されます。
                </p>
              </div>
              <div className="pt-2">
                <h4 className="font-bold text-sky-800">閏年の扱い</h4>
                <p className="mt-1.5">
                  本アプリでは、閏年を次の仕様として定めています。これは非公式の解釈です。
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  <li>
                    閏年の 2 月 29 日は、2 月 28 日と同じ「天牛ノ月 3
                    日」として扱います。
                  </li>
                  <li>
                    翌 3 月 1 日は「天牛ノ月 4
                    日」となります。これ以降の日付の対応は通常年と変わりません。
                  </li>
                </ul>
              </div>
            </HelpSection>

            <HelpSection id="help-privacy" title="情報の取り扱い">
              <p>表示方法の選択のみがお使いのブラウザに保存されます。</p>
              <p>
                アクセス解析や利用状況の追跡は行っておらず、外部サービスへ送信・保存することもありません。
              </p>
            </HelpSection>

            <HelpSection id="help-inspiration" title="インスピレーション元">
              <p>
                本アプリは、以下の作品と先行アプリからインスピレーションを受けて作成した非公式のファンアプリです。
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>
                  <a
                    className={linkClass}
                    href="https://sq-atlus.jp/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    『世界樹の迷宮』シリーズ
                  </a>
                </li>
                <li>
                  <a
                    className={linkClass}
                    href="https://gsv.xii.jp/tools/sqc/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    太陽暦→世界樹暦
                  </a>
                </li>
              </ul>
              <p>
                各権利者から権利に関する申し出があり、合意に至らなかった場合は、速やかに公開を取り下げます。
              </p>
            </HelpSection>

            <HelpSection id="help-references" title="参考文献">
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>
                  <a
                    className={linkClass}
                    href="https://etrian.fandom.com/wiki/Time"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Etrian Odyssey Wiki「Time」
                  </a>
                </li>
                <li>
                  <a
                    className={linkClass}
                    href="https://dic.pixiv.net/a/世界樹暦"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ピクシブ百科事典「世界樹暦」
                  </a>
                </li>
                <li>
                  <a
                    className={linkClass}
                    href="https://w.atwiki.jp/yougosq/pages/1305.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    SQ 用語辞典「世界樹世界の暦 (設定)」
                  </a>
                </li>
                <li>
                  <a
                    className={linkClass}
                    href="https://www.kadokawa.co.jp/product/301302003107/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    『世界樹の迷宮IV 伝承の巨神 公式マスターズガイド』
                  </a>
                </li>
              </ul>
            </HelpSection>

            <HelpSection id="help-terms" title="利用規約">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  本サービスは、予告なく変更、停止、または終了する場合があります。
                </li>
                <li>
                  表示は端末の日時をもとにしており、暦の対応の正確さを保証するものではありません。本サービスの利用による損害について、責任を負いません。
                </li>
              </ul>
            </HelpSection>

            <HelpSection id="help-changelog" title="更新履歴">
              <ChangelogRelease release={CHANGELOG[0]} />
              {CHANGELOG.length > 1 && (
                <details className="group">
                  <summary className="cursor-pointer text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-950 hover:decoration-sky-600">
                    以前の更新履歴
                  </summary>
                  <div className="mt-4 flex flex-col gap-4">
                    {CHANGELOG.slice(1).map((release) => (
                      <ChangelogRelease
                        key={release.version}
                        release={release}
                      />
                    ))}
                  </div>
                </details>
              )}
            </HelpSection>

            <div className="mt-6 border-t border-sky-100 pt-3 text-xs leading-relaxed text-slate-500">
              <p>アプリが気に入ったら、応援いただけると励みになります。</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>いいねを送る (準備中)</li>
                <li>
                  <a
                    className="text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-slate-700"
                    href="https://github.com/kem198/etrian-calendar"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
