import { CalendarView } from "@/components/calendar-view";
import { Clock } from "@/components/clock";

/**
 * トップページ。アプリ名、現在日時の時計、月カレンダーを表示する。
 * URL ルーティングは持たず、画面 1 枚で完結する。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-2 py-6 sm:px-4">
      <h1 className="text-xl font-bold">冒険者の暦</h1>
      <Clock />
      <CalendarView />
    </main>
  );
}
