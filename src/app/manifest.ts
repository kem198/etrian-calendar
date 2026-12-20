import type { MetadataRoute } from "next";

/**
 * ホーム画面へ追加した時に URL バーの無い単独表示で開くための
 * manifest。色はページ背景色に揃える。
 *
 * @returns manifest の内容
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "冒険者の暦",
    short_name: "冒険者の暦",
    description: "今日は何ノ月？",
    start_url: "/",
    display: "standalone",
    background_color: "#eaf4fb",
    theme_color: "#eaf4fb",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
