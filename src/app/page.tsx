import { CalendarPanel } from "@/components/calendar-panel";
import { HelpDialog } from "@/components/help-dialog";

/**
 * トップページ。
 *
 * - 現在日時の時計と今月のカレンダーを、1 枚のカードとして表示する。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center justify-center px-3 py-6 sm:px-4">
      <div className="w-full max-w-md overflow-hidden md:max-w-xl rounded-2xl border border-sky-200 bg-card shadow-[0_18px_40px_rgba(3,47,86,0.18)]">
        <CalendarPanel />
      </div>
      <div className="mt-2">
        <HelpDialog />
      </div>
    </main>
  );
}
