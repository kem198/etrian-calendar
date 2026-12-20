import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "冒険者の暦 - 今日は何ノ月？";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// ImageResponse は ttf / otf / woff のみ対応で、next/font/google の
// woff2 サブセットは渡せない。バイナリをリポジトリへ追加しないため、
// Fontsource パッケージ内の Noto Sans JP (700、woff) を読む。
const notoSansJP = await readFile(
  join(
    process.cwd(),
    "node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-700-normal.woff",
  ),
);

/**
 * OGP 画像をコードから生成する。図形は favicon (icon.svg) と同じ
 * カレンダーの枠と若葉で、色も揃える。
 *
 * @returns 1200x630 の PNG レスポンス
 */
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 72,
        backgroundColor: "#ffffff",
        fontFamily: "Noto Sans JP",
      }}
    >
      <svg width="360" height="360" viewBox="0 0 64 64">
        <rect x="5" y="7" width="54" height="50" rx="7" fill="#ffffff" />
        <path d="M5 14a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v6H5Z" fill="#16a34a" />
        <path
          d="M32 52V42"
          fill="none"
          stroke="#166534"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <path d="M32 44c-8 0-15-6-16-15 9 0 15 6 16 15Z" fill="#22c55e" />
        <path d="M32 44c8 0 15-6 16-15-9 0-15 6-16 15Z" fill="#15803d" />
        <path d="M19 54a13 6 0 0 1 26 0Z" fill="#92400e" />
        <rect
          x="5"
          y="7"
          width="54"
          height="50"
          rx="7"
          fill="none"
          stroke="#166534"
          strokeWidth="5"
        />
      </svg>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div
          style={{
            fontSize: 104,
            fontWeight: 700,
            color: "#166534",
            lineHeight: 1.1,
          }}
        >
          冒険者の暦
        </div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 700,
            color: "#16a34a",
            lineHeight: 1.1,
          }}
        >
          今日は何ノ月？
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Noto Sans JP",
          data: notoSansJP,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
