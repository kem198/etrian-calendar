import { Clock } from "@/components/clock";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-xl font-bold">冒険者の暦</h1>
      <Clock />
    </main>
  );
}
