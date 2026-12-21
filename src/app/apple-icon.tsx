import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

/**
 * apple-touch-icon をコードから生成する。favicon と同じ図形
 * (カレンダーの枠と帯、lucide の Sprout) を使う。iOS が角を丸めるため、
 * 背景は全面を白で埋める。
 *
 * @returns 180x180 の PNG レスポンス
 */
export default function Icon() {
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
    </div>,
    { ...size },
  );
}
