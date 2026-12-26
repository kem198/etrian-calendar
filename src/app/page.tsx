import { Table } from "lucide-react";
import Link from "next/link";
import { buttonClassName } from "@/components/button";
import { CalendarPanel } from "@/components/calendar-panel";
import { HelpDialog } from "@/components/help-dialog";

/**
 * トップページ。
 *
 * - 現在日時の時計と今月のカレンダーを、1 枚のカードとして表示する。
 * - カードの下に、「このアプリについて」と対応表への入口を並べる。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center justify-center gap-2 px-3 py-6 sm:px-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-200 bg-card shadow-[0_18px_40px_rgba(3,47,86,0.18)] md:max-w-xl">
        <CalendarPanel />
      </div>
      <div className="flex w-full max-w-md flex-col items-start md:max-w-xl">
        <HelpDialog />
        <Link
          href="/table"
          className={buttonClassName({
            className:
              "px-3 font-normal text-sky-950/70 underline-offset-4 hover:bg-transparent hover:text-sky-950 hover:underline",
          })}
        >
          <Table aria-hidden="true" className="size-4 translate-y-px" />
          対応表で見る
        </Link>
      </div>
    </main>
  );
}
