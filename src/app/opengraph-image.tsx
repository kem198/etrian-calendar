import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "冒険者の暦";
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
 * OGP 画像をコードから生成する。
 *
 * - 深い青のグラデーションに、favicon の図形、題名、月色の帯を置く。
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
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Noto Sans JP",
        backgroundImage:
          "linear-gradient(180deg, #0d5a94 0%, #07406e 48%, #032f56 100%)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <svg
          width="150"
          height="150"
          viewBox="0 0 24 24"
          style={{ marginTop: 12 }}
        >
          <g
            fill="none"
            stroke="#4ade80"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          >
            <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
            <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
            <path d="M5 21h14" />
          </g>
        </svg>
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
