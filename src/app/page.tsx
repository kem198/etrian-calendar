import { Clock } from "@/components/clock";

/**
 * トップページ。アプリ名と現在日時の時計を表示する。
 *
 * @returns ページの表示要素
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-xl font-bold">冒険者の暦</h1>
      <Clock />
    </main>
  );
}
