import { Clock } from "@/components/clock";
import { MonthCalendar } from "@/components/month-calendar";

/**
 * トップページ。アプリ名と現在日時の時計、今月のカレンダーを表示する。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-6">
      <h1 className="text-xl font-bold">冒険者の暦</h1>
      <Clock />
      <MonthCalendar />
    </main>
  );
}
