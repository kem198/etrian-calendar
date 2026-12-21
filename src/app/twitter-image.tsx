import { ImageResponse } from "next/og";

export const size = {
  width: 600,
  height: 600,
};
export const contentType = "image/png";

/**
 * X の小さいカード (`summary`) 用の正方形画像をコードから生成する。
 *
 * - 図形は favicon と同じものを使う (カレンダーの枠と帯、lucide の `Sprout`)。
 * - 小さいサムネイルでは文字が読みにくいため、文字は入れない。
 * - 他のサービス向けの大きい OGP 画像は `opengraph-image.tsx` のまま残す。
 *
 * @returns 600x600 の PNG レスポンス
 */
export const alt = "冒険者の暦";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ffffff",
      }}
    >
      <svg width="560" height="560" viewBox="0 0 64 64">
        <defs>
          <linearGradient
            id="frame-blue"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="7"
            x2="0"
            y2="57"
          >
            <stop offset="0" stopColor="#0d5a94" />
            <stop offset="0.48" stopColor="#07406e" />
            <stop offset="1" stopColor="#032f56" />
          </linearGradient>
        </defs>
        <rect x="5" y="7" width="54" height="50" rx="7" fill="#ffffff" />
        <path
          d="M5 14a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v6H5Z"
          fill="url(#frame-blue)"
        />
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
          stroke="url(#frame-blue)"
          strokeWidth="5"
        />
      </svg>
    </div>,
    { ...size },
  );
}
