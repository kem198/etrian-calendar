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

// 13 か月と鬼乎ノ日のアクセント色。画面側の月色 (calendar.ts の
// ホバー地の元色) と同じ並びにする。
const MONTH_ACCENT_COLORS = [
  "#6FD2C8",
  "#80D8AF",
  "#89F3B4",
  "#90F8AF",
  "#9AEC57",
  "#8AE755",
  "#A0EB57",
  "#F3B942",
  "#E1B042",
  "#DFB547",
  "#87D8F3",
  "#88DCF3",
  "#88DAED",
  "#F05A9C",
];

/**
 * OGP 画像をコードから生成する。画面のあしらいに合わせ、上部は深い青の
 * グラデーション、下部は淡い青地にし、favicon のカレンダーと若葉、
 * 月色の帯を添える。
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
        flexDirection: "column",
        fontFamily: "Noto Sans JP",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          height: 392,
          padding: "0 96px",
          backgroundImage:
            "linear-gradient(180deg, #0d5a94 0%, #07406e 48%, #032f56 100%)",
        }}
      >
        <div
          style={{
            fontSize: 118,
            fontWeight: 700,
            color: "#ffffff",
            lineHeight: 1.1,
          }}
        >
          冒険者の暦
        </div>
        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 44,
          }}
        >
          {MONTH_ACCENT_COLORS.map((color) => (
            <div
              key={color}
              style={{
                width: 56,
                height: 14,
                borderRadius: 7,
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 56,
          flex: 1,
          padding: "0 96px",
          backgroundColor: "#eaf4fb",
        }}
      >
        <svg width="168" height="168" viewBox="0 0 64 64">
          <rect x="5" y="7" width="54" height="50" rx="7" fill="#ffffff" />
          <path d="M5 14a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v6H5Z" fill="#0A2348" />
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
            stroke="#0A2348"
            strokeWidth="5"
          />
        </svg>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: "#0A2348",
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
