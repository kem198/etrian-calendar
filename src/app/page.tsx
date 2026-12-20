import { Clock } from "@/components/clock";
import { MonthCalendar } from "@/components/month-calendar";

/**
 * トップページ。アプリ名と現在日時の時計、今月のカレンダーを表示する。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 px-3 py-8 sm:px-4">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-base font-bold tracking-widest text-muted-foreground">
          冒険者の暦
        </h1>
        <Clock />
      </header>
      <MonthCalendar />
    </main>
  );
}
