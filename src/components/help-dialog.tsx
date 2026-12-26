"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Info, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonClassName } from "@/components/button";
import { etrianMonthColorClass, etrianMonthDefinitions } from "@/lib/calendar";
import { CHANGELOG } from "@/lib/changelog";
import { cn } from "@/lib/utils";

const linkClass =
  "text-sky-800 underline decoration-sky-300 underline-offset-4 transition-colors duration-150 ease-out hover:text-sky-950 hover:decoration-sky-600";

// 目次と節で同じ識別子と見出しを使う
const HELP_SECTIONS = [
  { id: "help-about", title: "このアプリは何？" },
  { id: "help-calendar", title: "世界樹歴とは" },
  { id: "help-leap-year", title: "閏年の扱い" },
  { id: "help-sources", title: "クレジット" },
  { id: "help-privacy", title: "情報の取り扱い・免責事項" },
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
    <section id={id} className="flex scroll-mt-1 flex-col gap-2">
      <h3 className="border-b border-sky-200 pb-1.5 text-base font-bold text-sky-950">
        {title}
      </h3>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-slate-700 lg:text-[15px]">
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
    <div className="flex flex-col gap-1.5">
      <div className="font-mono">
        {release.version}
        <span className="text-slate-500">
          {" | "}
          {release.date}
        </span>
      </div>
      <ul className="flex list-disc flex-col gap-1.5 pl-5">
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
 * - カレンダーの状態を保ったまま重ねて開く。対応表へのリンクだけ別ページへ移る。
 * - フォーカスの閉じ込めと `Escape` での終了は、Base UI の `Dialog` に任せる。
 *
 * @returns 「このアプリについて」の表示要素
 */
export function HelpDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className={buttonClassName({
          className:
            "px-3 font-normal text-sky-950/70 underline-offset-4 hover:bg-transparent hover:text-sky-950 hover:underline",
        })}
      >
        <Info aria-hidden="true" className="size-4 translate-y-px" />
        このアプリについて
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-sky-950/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-lg sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] lg:max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-[0_18px_40px_rgba(3,47,86,0.28)] transition-[scale,opacity] duration-150 ease-out outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
          <div className="flex shrink-0 items-center justify-between border-b border-sky-100 px-4 py-3 sm:px-6 lg:px-8">
            <Dialog.Title className="flex items-center gap-1.5 text-base font-bold text-sky-950 sm:text-lg">
              <Info aria-hidden="true" className="size-5 translate-y-px" />
              このアプリについて
            </Dialog.Title>
            <Dialog.Close
              aria-label="閉じる"
              className={buttonClassName({
                size: "icon",
                className: "text-slate-600 hover:text-sky-950",
              })}
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <div className="flex flex-col gap-6 overflow-y-auto px-4 py-5 motion-safe:scroll-smooth sm:px-6 lg:px-8">
            <nav
              aria-label="目次"
              className="flex flex-col gap-1.5 rounded-xl bg-sky-50 px-4 py-3"
            >
              <p className="text-xs font-bold tracking-wide text-sky-900">
                目次
              </p>
              <ul className="flex flex-col gap-1 text-sm">
                {HELP_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() =>
                        document
                          .getElementById(section.id)
                          ?.scrollIntoView({ block: "start" })
                      }
                    >
                      {section.title}
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>

            <HelpSection id="help-about" title="このアプリは何？">
              <p>
                「冒険者の暦」は、世界樹の迷宮シリーズの暦 (以下、世界樹歴)
                と太陽暦を見比べられる、非公式のファンアプリです。
              </p>
            </HelpSection>

            <HelpSection id="help-calendar" title="世界樹歴とは">
              <p>
                世界樹歴は、1 年 365 日を「28 日 × 13 か月」と大晦日の 1
                日で区切る暦です。
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px] lg:text-sm">
                  <thead>
                    <tr className="border-b border-sky-200 text-slate-500">
                      <th scope="col" className="py-1.5 pr-2 font-medium">
                        名称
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
                        <td className="py-1.5 pr-2">
                          {definition.englishName}
                        </td>
                        <td className="py-1.5 text-right whitespace-nowrap">
                          {definition.days} 日
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-left">
                <Link href="/table" className={linkClass}>
                  太陽暦との対応表を見る
                </Link>
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                <li>
                  1 年は「皇帝ノ月」から始まり、続いて十二支にちなんだ月が 12
                  か月並びます。
                </li>
                <li>大晦日は、どの月にも属さない「鬼乎ノ日」です。</li>
              </ul>

              <p>
                本アプリでは、世界樹歴の各日を対応する太陽暦の日付と並べて表示します。
              </p>
            </HelpSection>

            <HelpSection id="help-leap-year" title="閏年の扱い">
              <p>
                公式資料に閏年の定めがないため、本アプリでは次のように扱います。
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                <li>
                  閏年の 2 月 29 日は、2 月 28 日と同じ「天牛ノ月 3
                  日」として扱います。
                </li>
                <li>
                  翌 3 月 1 日は「天牛ノ月 4
                  日」となります。これ以降の日付の対応は通常年と変わりません。
                </li>
              </ul>
            </HelpSection>

            <HelpSection id="help-sources" title="クレジット">
              <h4 className="font-bold text-sky-800">インスピレーション元</h4>
              <p>
                本アプリは、以下の作品と先行アプリから着想を得て制作しました。
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5">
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
              <h4 className="pt-2 font-bold text-sky-800">参考文献</h4>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                <li>
                  <a
                    className={linkClass}
                    href="https://www.kadokawa.co.jp/product/301302003107/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    世界樹の迷宮IV 伝承の巨神 公式マスターズガイド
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
                    href="https://etrian.fandom.com/wiki/Time"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Etrian Odyssey Wiki「Time」
                  </a>
                </li>
              </ul>
            </HelpSection>

            <HelpSection id="help-privacy" title="情報の取り扱い・免責事項">
              <ul className="flex list-disc flex-col gap-1.5 pl-5">
                <li>
                  表示方法の選択だけがブラウザに保存され、外部へ送信されません。
                </li>
                <li>
                  本アプリは、予告なく変更、停止、または終了する場合があります。
                </li>
                <li>
                  表示は端末の日時をもとにしており、暦の対応の正確さを保証するものではありません。
                </li>
              </ul>
            </HelpSection>

            <HelpSection id="help-changelog" title="更新履歴">
              <div className="flex flex-col gap-3 text-xs lg:text-[13px]">
                <ChangelogRelease release={CHANGELOG[0]} />
                {CHANGELOG.length > 1 && (
                  <details className="group">
                    <summary className="cursor-pointer text-sky-800 underline decoration-sky-300 underline-offset-4 transition-colors duration-150 ease-out group-open:pb-4 hover:text-sky-950 hover:decoration-sky-600">
                      以前の更新履歴
                    </summary>
                    <div className="flex flex-col gap-4">
                      {CHANGELOG.slice(1).map((release) => (
                        <ChangelogRelease
                          key={release.version}
                          release={release}
                        />
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </HelpSection>

            <div className="flex flex-col gap-1.5 border-t border-sky-100 pt-3 text-xs leading-relaxed text-slate-500">
              <p>アプリが気に入ったら、応援いただけると励みになります。</p>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                <li>
                  <a
                    className="text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors duration-150 ease-out hover:text-slate-700"
                    href="https://x.com/kem198_x/status/2136775722274550115"
                    target="_blank"
                    rel="noreferrer"
                  >
                    いいねを送る
                  </a>
                </li>
                <li>
                  <a
                    className="text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors duration-150 ease-out hover:text-slate-700"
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
