import { Clock } from "@/components/clock";
import { MonthCalendar } from "@/components/month-calendar";

/**
 * トップページ。アプリ名と現在日時の時計、今月のカレンダーを表示する。
 * 題名と時計の上部は濃い青のパネルにし、カレンダー本体はライトの
 * まま 1 枚のカードとしてつなげる。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="etrian-page-background flex flex-1 flex-col items-center justify-center px-3 py-6 sm:px-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-300/80 bg-card shadow-[0_18px_40px_rgba(3,47,86,0.18)]">
        <header className="etrian-status-panel flex flex-col items-center gap-3 px-4 pt-6 pb-7 text-center text-white">
          <h1 className="rounded-full border border-sky-300/70 bg-sky-950/35 px-5 py-1 text-base font-bold tracking-widest text-sky-50 shadow-[inset_0_1px_0_rgba(186,230,253,0.35)]">
            冒険者の暦
          </h1>
          <Clock />
          <div
            aria-hidden="true"
            className="h-1 w-24 rounded-full bg-sky-400/90"
          />
        </header>
        <MonthCalendar />
      </div>
    </main>
  );
}
