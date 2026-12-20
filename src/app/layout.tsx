import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "700"],
  fallback: ["Hiragino Kaku Gothic ProN", "Yu Gothic", "sans-serif"],
});

export const metadata: Metadata = {
  title: "冒険者の暦",
  description: "今日は何ノ月？",
  // ホーム画面へ追加した時は URL バーの無い単独表示で開く
  appleWebApp: {
    capable: true,
    title: "冒険者の暦",
    statusBarStyle: "default",
  },
  other: {
    // Next.js が出す mobile-web-app-capable に加え、旧 iOS 向けにも出す
    "apple-mobile-web-app-capable": "yes",
  },
};

// ブラウザ UI の色はページ背景色に揃える。鬼乎ノ日の日は
// Clock が淡ピンクへ差し替える
export const viewport: Viewport = {
  themeColor: "#eaf4fb",
};

/**
 * 全ページ共通のルートレイアウト。言語とフォントを設定する。
 *
 * @param props - レイアウトの props
 * @param props.children - ページ内容
 * @returns html 要素を含む表示要素
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${notoSansJP.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
