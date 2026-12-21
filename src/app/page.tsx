import { Clock } from "@/components/clock";
import { HelpDialog } from "@/components/help-dialog";
import { MonthCalendar } from "@/components/month-calendar";

/**
 * トップページ。
 *
 * - 現在日時の時計と今月のカレンダーを表示する。
 * - 時計の上部パネルは深い青のまま、月名だけ月色にする。
 * - カレンダー本体はライトのまま、1 枚のカードとしてつなげる。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center justify-center px-3 py-6 sm:px-4">
      <div className="w-full max-w-md overflow-hidden md:max-w-xl rounded-2xl border border-sky-200 bg-card shadow-[0_18px_40px_rgba(3,47,86,0.18)]">
        <Clock />
        <MonthCalendar />
      </div>
      <div className="mt-2">
        <HelpDialog />
      </div>
    </main>
  );
}
