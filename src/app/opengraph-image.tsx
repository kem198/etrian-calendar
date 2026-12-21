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
 * グラデーション、下部は淡い青地にし、favicon のカレンダーと Sprout、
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
          <g
            transform="translate(17 24) scale(1.25)"
            fill="none"
            stroke="#15803d"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
          >
            <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
            <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
            <path d="M5 21h14" />
          </g>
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
