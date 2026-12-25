export type SolarDate = {
  year: number;
  month: number;
  day: number;
};

export type EtrianMonth =
  1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | "year-end";

export type EtrianDate = {
  year: number;
  month: EtrianMonth;
  day: number;
};

export type CalendarBasis = "solar" | "etrian";

// 月色は Fandom 各月画像から抽出した色を土台にする。春 3 月
// (笛鼠・天牛・王虎) も抽出色を使い、桜色は残さない。
// ライト地は白地で読めるよう暗く調整する。セルのホバー地は
// 画像のアクセント色を薄めた色にし、鬼乎ノ日は赤系にする。ルビの読みは
// SQ 用語辞典
// 「世界樹世界の暦 (設定)」による (出典は『世界樹の迷宮IV
// 伝承の巨神 公式マスターズガイド』とされる)。
const ETRIAN_MONTHS = [
  {
    month: 1,
    name: "皇帝ノ月",
    reading: "こうていのつき",
    englishName: "Emperor",
    colorClass: "text-[#175751]",
    barClass: "bg-[#318078]",
    hoverBackgroundClass: "hover:bg-[#6FD2C8]/15",
    theme: {
      pageBackground: "#EBF9F7",
      gridColor: "#6FD2C8",
      deepColor: "#163A36",
      paleColor: "#93DDD6",
      darkColor: "#318078",
      headerTop: "#2C6195",
      headerMiddle: "#004F9E",
      headerBottom: "#003061",
      headerTextTop: "#DAFF9F",
      headerTextMiddle: "#7BFFDE",
      headerTextBottom: "#2E8FC0",
    },
  },
  {
    month: 2,
    name: "笛鼠ノ月",
    reading: "ふえねずみのつき",
    englishName: "Dormouse",
    colorClass: "text-[#1B583D]",
    barClass: "bg-[#398160]",
    hoverBackgroundClass: "hover:bg-[#80D8AF]/15",
    theme: {
      pageBackground: "#EDFAF4",
      gridColor: "#80D8AF",
      deepColor: "#1A3A2B",
      paleColor: "#A0E2C3",
      darkColor: "#398160",
      headerTop: "#27697F",
      headerMiddle: "#005E7E",
      headerBottom: "#003B4F",
      headerTextTop: "#DAFF9F",
      headerTextMiddle: "#A8FDBF",
      headerTextBottom: "#0F99A0",
    },
  },
  {
    month: 3,
    name: "天牛ノ月",
    reading: "てんぎゅうのつき",
    englishName: "Taurus",
    colorClass: "text-[#195832]",
    barClass: "bg-[#368355]",
    hoverBackgroundClass: "hover:bg-[#89F3B4]/15",
    theme: {
      pageBackground: "#EEFDF4",
      gridColor: "#89F3B4",
      deepColor: "#183B26",
      paleColor: "#A6F6C7",
      darkColor: "#368355",
      headerTop: "#27697F",
      headerMiddle: "#005E7E",
      headerBottom: "#003B4F",
      headerTextTop: "#DAFF9F",
      headerTextMiddle: "#A8FDBF",
      headerTextBottom: "#0F99A0",
    },
  },
  {
    month: 4,
    name: "王虎ノ月",
    reading: "おうこのつき",
    englishName: "Tiger",
    colorClass: "text-[#1B582D]",
    barClass: "bg-[#38834E]",
    hoverBackgroundClass: "hover:bg-[#90F8AF]/15",
    theme: {
      pageBackground: "#EFFEF4",
      gridColor: "#90F8AF",
      deepColor: "#193B23",
      paleColor: "#ACFAC3",
      darkColor: "#38834E",
      headerTop: "#27697F",
      headerMiddle: "#005E7E",
      headerBottom: "#003B4F",
      headerTextTop: "#E4FFB0",
      headerTextMiddle: "#ABFEBD",
      headerTextBottom: "#3EA09F",
    },
  },
  {
    month: 5,
    name: "素兎ノ月",
    reading: "すうさぎのつき",
    englishName: "Lapin",
    colorClass: "text-[#2C5B06]",
    barClass: "bg-[#49811C]",
    hoverBackgroundClass: "hover:bg-[#9AEC57]/15",
    theme: {
      pageBackground: "#F1FCE7",
      gridColor: "#9AEC57",
      deepColor: "#213A0D",
      paleColor: "#B3F181",
      darkColor: "#49811C",
      headerTop: "#236961",
      headerMiddle: "#005E53",
      headerBottom: "#003B33",
      headerTextTop: "#E5F39E",
      headerTextMiddle: "#B4F555",
      headerTextBottom: "#11885B",
    },
  },
  {
    month: 6,
    name: "虹竜ノ月",
    reading: "にじりゅうのつき",
    englishName: "Uroboros",
    colorClass: "text-[#255B06]",
    barClass: "bg-[#41811C]",
    hoverBackgroundClass: "hover:bg-[#8AE755]/15",
    theme: {
      pageBackground: "#EFFCE7",
      gridColor: "#8AE755",
      deepColor: "#1D3A0D",
      paleColor: "#A7ED80",
      darkColor: "#41811C",
      headerTop: "#236961",
      headerMiddle: "#005E53",
      headerBottom: "#003B33",
      headerTextTop: "#E8F79E",
      headerTextMiddle: "#B2FA52",
      headerTextBottom: "#0F9E55",
    },
  },
  {
    month: 7,
    name: "白蛇ノ月",
    reading: "しろへびのつき",
    englishName: "Serpent",
    colorClass: "text-[#2F5A06]",
    barClass: "bg-[#4D801C]",
    hoverBackgroundClass: "hover:bg-[#A0EB57]/15",
    theme: {
      pageBackground: "#F2FCE7",
      gridColor: "#A0EB57",
      deepColor: "#233A0D",
      paleColor: "#B8F081",
      darkColor: "#4D801C",
      headerTop: "#236961",
      headerMiddle: "#005E53",
      headerBottom: "#003B33",
      headerTextTop: "#E1F19B",
      headerTextMiddle: "#ACFA4D",
      headerTextBottom: "#11885C",
    },
  },
  {
    month: 8,
    name: "風馬ノ月",
    reading: "ふうまのつき",
    englishName: "Stallion",
    colorClass: "text-[#684600]",
    barClass: "bg-[#976C12]",
    hoverBackgroundClass: "hover:bg-[#F3B942]/15",
    theme: {
      pageBackground: "#FDF5E5",
      gridColor: "#F3B942",
      deepColor: "#443108",
      paleColor: "#F6CA71",
      darkColor: "#976C12",
      headerTop: "#61532C",
      headerMiddle: "#574308",
      headerBottom: "#3A2C00",
      headerTextTop: "#FFF3A0",
      headerTextMiddle: "#F4C84A",
      headerTextBottom: "#AA5D1D",
    },
  },
  {
    month: 9,
    name: "金羊ノ月",
    reading: "きんようのつき",
    englishName: "Aries",
    colorClass: "text-[#684800]",
    barClass: "bg-[#946D15]",
    hoverBackgroundClass: "hover:bg-[#E1B042]/15",
    theme: {
      pageBackground: "#FBF4E5",
      gridColor: "#E1B042",
      deepColor: "#433109",
      paleColor: "#E8C471",
      darkColor: "#946D15",
      headerTop: "#61532C",
      headerMiddle: "#574308",
      headerBottom: "#3A2C00",
      headerTextTop: "#FFF0A0",
      headerTextMiddle: "#F0C74C",
      headerTextBottom: "#AA5D1D",
    },
  },
  {
    month: 10,
    name: "飛猴ノ月",
    reading: "ひろうのつき",
    englishName: "Capuchin",
    colorClass: "text-[#664C02]",
    barClass: "bg-[#927119]",
    hoverBackgroundClass: "hover:bg-[#DFB547]/15",
    theme: {
      pageBackground: "#FBF5E5",
      gridColor: "#DFB547",
      deepColor: "#42330B",
      paleColor: "#E7C875",
      darkColor: "#927119",
      headerTop: "#61532C",
      headerMiddle: "#574308",
      headerBottom: "#3A2C00",
      headerTextTop: "#F8F47F",
      headerTextMiddle: "#F5CB4E",
      headerTextBottom: "#A86A1D",
    },
  },
  {
    month: 11,
    name: "火鳥ノ月",
    reading: "かちょうのつき",
    englishName: "Phoenix",
    colorClass: "text-[#1B5162]",
    barClass: "bg-[#3B7C92]",
    hoverBackgroundClass: "hover:bg-[#87D8F3]/15",
    theme: {
      pageBackground: "#EEFAFD",
      gridColor: "#87D8F3",
      deepColor: "#1B3842",
      paleColor: "#A5E2F6",
      darkColor: "#3B7C92",
      headerTop: "#3D4B56",
      headerMiddle: "#213546",
      headerBottom: "#12222E",
      headerTextTop: "#E8FFFF",
      headerTextMiddle: "#9AFCFE",
      headerTextBottom: "#4676A3",
    },
  },
  {
    month: 12,
    name: "戌神ノ月",
    reading: "いぬがみのつき",
    englishName: "Demiurge",
    colorClass: "text-[#1B5160]",
    barClass: "bg-[#3A7B8D]",
    hoverBackgroundClass: "hover:bg-[#88DCF3]/15",
    theme: {
      pageBackground: "#EEFAFD",
      gridColor: "#88DCF3",
      deepColor: "#1A373F",
      paleColor: "#A6E5F6",
      darkColor: "#3A7B8D",
      headerTop: "#3D4B56",
      headerMiddle: "#213546",
      headerBottom: "#12222E",
      headerTextTop: "#C7FFF7",
      headerTextMiddle: "#A0FFFE",
      headerTextBottom: "#357197",
    },
  },
  {
    month: 13,
    name: "怒猪ノ月",
    reading: "どちょのつき",
    englishName: "Khrysaor",
    colorClass: "text-[#1B515F]",
    barClass: "bg-[#3B7D8C]",
    hoverBackgroundClass: "hover:bg-[#88DAED]/15",
    theme: {
      pageBackground: "#EEFAFC",
      gridColor: "#88DAED",
      deepColor: "#1B383F",
      paleColor: "#A6E3F2",
      darkColor: "#3B7D8C",
      headerTop: "#3D4B56",
      headerMiddle: "#213546",
      headerBottom: "#12222E",
      headerTextTop: "#E0FFFF",
      headerTextMiddle: "#9CFEFE",
      headerTextBottom: "#386A90",
    },
  },
  {
    month: "year-end",
    name: "鬼乎ノ日",
    reading: "ものかのひ",
    englishName: "Summoner",
    colorClass: "text-[#731E42]",
    barClass: "bg-[#A8436F]",
    hoverBackgroundClass: "hover:bg-[#A8436F]/12",
    theme: {
      pageBackground: "#FBEEF3",
      gridColor: "#D9A7BC",
      deepColor: "#6B1038",
      paleColor: "#F7C6DD",
      darkColor: "#A8436F",
      headerTop: "#6E143B",
      headerMiddle: "#5B0D30",
      headerBottom: "#3E0820",
      headerTextTop: "#FFB0D8",
      headerTextMiddle: "#FE36A6",
      headerTextBottom: "#C2184A",
    },
  },
] as const satisfies readonly {
  month: EtrianMonth;
  name: string;
  reading: string;
  englishName: string;
  colorClass: string;
  barClass: string;
  hoverBackgroundClass: string;
  theme: {
    pageBackground: string;
    gridColor: string;
    deepColor: string;
    paleColor: string;
    darkColor: string;
    headerTop: string;
    headerMiddle: string;
    headerBottom: string;
    headerTextTop: string;
    headerTextMiddle: string;
    headerTextBottom: string;
  };
}[];

const SOLAR_MONTH_DAYS = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
] as const;

/**
 * 閏年かどうかを判定する。
 *
 * @param year - 判定する年
 * @returns 閏年なら `true`
 */
export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function solarMonthDays(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return SOLAR_MONTH_DAYS[month - 1];
}

/**
 * 太陽暦の日付として妥当か検証する。
 *
 * @param date - 検証する日付
 * @param date.year - 年
 * @param date.month - 月 (1〜12)
 * @param date.day - 日
 * @throws {@link RangeError} 年・月・日が整数でない、または存在しない日付の場合
 */
function assertSolarDate({ year, month, day }: SolarDate): void {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > solarMonthDays(year, month)
  ) {
    throw new RangeError(`不正な太陽暦の日付: ${year}-${month}-${day}`);
  }
}

/**
 * 世界樹歴の日付として妥当か検証する。
 *
 * @param date - 検証する日付
 * @param date.year - 年
 * @param date.month - 月 (1〜13 または `"year-end"`)
 * @param date.day - 日
 * @throws {@link RangeError} 月が 1〜13 でも `"year-end"` でもない、または日が範囲外の場合
 */
function assertEtrianDate({ year, month, day }: EtrianDate): void {
  const isValidMonth =
    month === "year-end" ||
    (Number.isInteger(month) && month >= 1 && month <= 13);
  const maxDay = month === "year-end" ? 1 : 28;
  if (
    !isValidMonth ||
    !Number.isInteger(year) ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > maxDay
  ) {
    throw new RangeError(`不正な世界樹歴の日付: ${year}-${month}-${day}`);
  }
}

/**
 * 調整後の年内通算日 (1 始まり) を返す。
 *
 * - 閏年の 2 月 29 日は、2 月 28 日と同じ通算日として扱う。
 * - 3 月以降は 1 日繰り上げる。
 *
 * @param date - 太陽暦の日付 (検証済みであること)
 * @param date.year - 年
 * @param date.month - 月
 * @param date.day - 日
 * @returns 1〜365 の通算日
 */
function adjustedDayOfYear({ year, month, day }: SolarDate): number {
  let total = day;
  for (let m = 1; m < month; m += 1) {
    total += solarMonthDays(year, m);
  }
  if (isLeapYear(year) && (month > 2 || (month === 2 && day === 29)))
    total -= 1;
  return total;
}

/**
 * 調整後の年内通算日を太陽暦の日付へ戻す。
 *
 * - 閏年は 3 月以降が 1 日ずれる。
 *
 * @param year - 年
 * @param adjustedDay - 調整後の通算日 (1〜365)
 * @returns 対応する太陽暦の日付
 * @throws {@link RangeError} 通算日が範囲外の場合
 */
function solarDateFromAdjustedDayOfYear(
  year: number,
  adjustedDay: number,
): SolarDate {
  // 調整後の通算日を実日付へ戻す。閏年は 3 月以降が 1 日ずれる。
  let remaining = adjustedDay + (isLeapYear(year) && adjustedDay >= 60 ? 1 : 0);
  for (let month = 1; month <= 12; month += 1) {
    const days = solarMonthDays(year, month);
    if (remaining <= days) return { year, month, day: remaining };
    remaining -= days;
  }
  throw new RangeError(`不正な年内通算日: ${year}-${adjustedDay}`);
}

/**
 * 太陽暦から世界樹歴へ変換する。
 *
 * - 1 月 1 日が皇帝ノ月 1 日に対応する。
 * - 12 月 31 日が鬼乎ノ日 1 日に対応する。
 *
 * @param solar - 変換する太陽暦の日付
 * @returns 対応する世界樹歴の日付
 * @throws {@link RangeError} 存在しない日付の場合
 */
export function solarToEtrian(solar: SolarDate): EtrianDate {
  assertSolarDate(solar);
  const adjustedDay = adjustedDayOfYear(solar);
  if (adjustedDay === 365)
    return { year: solar.year, month: "year-end", day: 1 };
  return {
    year: solar.year,
    month: (Math.floor((adjustedDay - 1) / 28) + 1) as EtrianMonth,
    day: ((adjustedDay - 1) % 28) + 1,
  };
}

/**
 * 世界樹歴から太陽暦へ変換する。
 *
 * - 閏年の天牛ノ月 3 日は、2 月 28 日と 29 日の両方に対応する。
 * - 2 つ目のセルを指す場合は、`occurrence` に `"second"` を渡す。
 *
 * @param etrian - 変換する世界樹歴の日付
 * @param occurrence - 閏年の天牛ノ月 3 日でどちらのセルを指すか。既定は `"first"` (2 月 28 日)
 * @returns 対応する太陽暦の日付
 * @throws {@link RangeError} 存在しない日付の場合、または `"second"` が閏年の天牛ノ月 3 日以外に指定された場合
 */
export function etrianToSolar(
  etrian: EtrianDate,
  occurrence: "first" | "second" = "first",
): SolarDate {
  assertEtrianDate(etrian);
  if (occurrence === "second") {
    if (!(etrian.month === 3 && etrian.day === 3 && isLeapYear(etrian.year))) {
      throw new RangeError("2 つ目のセルが存在するのは閏年の天牛ノ月 3 日だけ");
    }
    return { year: etrian.year, month: 2, day: 29 };
  }
  const adjustedDay =
    etrian.month === "year-end" ? 365 : (etrian.month - 1) * 28 + etrian.day;
  return solarDateFromAdjustedDayOfYear(etrian.year, adjustedDay);
}

/**
 * 世界樹歴の月の定義を返す。
 *
 * - 型の範囲外の月は、他の検証関数とそろえて `RangeError` で知らせる。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns 月の定義
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
function etrianMonthEntry(month: EtrianMonth) {
  const entry = ETRIAN_MONTHS.find((item) => item.month === month);
  if (!entry) {
    throw new RangeError(`不正な世界樹歴の月: ${month}`);
  }
  return entry;
}

/**
 * 世界樹歴の月の名前を返す。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns 月名。鬼乎ノ日は「鬼乎ノ日」
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthName(month: EtrianMonth): string {
  return etrianMonthEntry(month).name;
}

/**
 * 世界樹歴の月の文字色クラスを返す。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns Tailwind の文字色クラス名
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthColorClass(month: EtrianMonth): string {
  return etrianMonthEntry(month).colorClass;
}

/**
 * 月の見出し下バーの色クラスを返す。
 *
 * - 文字色と同じ濃い月色を使い、淡い月でもバーが埋もれないようにする。
 * - 鬼乎ノ日は `E6` トーンのくすんだピンクになる。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns Tailwind の背景色クラス名
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthBarClass(month: EtrianMonth): string {
  return etrianMonthEntry(month).barClass;
}

/**
 * 世界樹歴の日付を表示用文字列にする。
 *
 * @param etrian - 整形する日付
 * @returns 「怒猪ノ月 17 日」のような文字列
 * @throws {@link RangeError} 存在しない日付の場合
 */
export function formatEtrianDate(etrian: EtrianDate): string {
  assertEtrianDate(etrian);
  // 鬼乎ノ日はゲーム内でも日を付けず「鬼乎ノ日」だけで表示する
  if (etrian.month === "year-end") {
    return etrianMonthName(etrian.month);
  }
  return `${etrianMonthName(etrian.month)} ${etrian.day} 日`;
}

/**
 * 基準日を含む表示月を返す。
 *
 * - 世界樹歴基準では鬼乎ノ日も 14 ページ目として独立に表示するため、12 月 31 日は `"year-end"` を返す。
 * - 基準を切り替えても基準日自体は変えないので、往復してもずれない。
 *
 * @param anchor - 基準日 (太陽暦)
 * @param basis - 表示基準
 * @returns 表示する年と月。月は太陽暦基準で 1〜12、世界樹歴基準で 1〜13 または `"year-end"`
 * @throws {@link RangeError} 基準日が存在しない日付の場合
 */
export function displayMonthForAnchor(
  anchor: SolarDate,
  basis: CalendarBasis,
): { year: number; month: number | "year-end" } {
  assertSolarDate(anchor);
  if (basis === "solar") return { year: anchor.year, month: anchor.month };
  const etrian = solarToEtrian(anchor);
  return { year: etrian.year, month: etrian.month };
}

/**
 * 月送り後の基準日を返す。
 *
 * - 移動先の月の半ばの日を基準日にする。
 * - 初日にすると、基準を切り替えたときに、表示していた月と対応しない前の月が出る場合があるため。
 *     - 例: 太陽暦 12 月から切り替えると、怒猪ノ月ではなく戌神ノ月になる。
 * - 世界樹歴基準は鬼乎ノ日を 14 ページ目として数える。
 * - 鬼乎ノ日へ送った場合は、その日自体 (12 月 31 日) を基準日にする。
 *
 * @param anchor - 現在の基準日 (太陽暦)
 * @param basis - 表示基準
 * @param delta - 送る月数 (整数)。負数で前月方向
 * @returns 移動先の月の半ばの日 (太陽暦)。鬼乎ノ日へ送った場合は 12 月 31 日
 * @throws {@link RangeError} 基準日が存在しない日付、または `delta` が整数でない場合
 */
export function moveAnchorByMonth(
  anchor: SolarDate,
  basis: CalendarBasis,
  delta: number,
): SolarDate {
  if (!Number.isInteger(delta)) {
    throw new RangeError(`不正な月送り数: ${delta}`);
  }
  const current = displayMonthForAnchor(anchor, basis);
  const monthCount = basis === "solar" ? 12 : 14;
  // 鬼乎ノ日は世界樹歴の 14 ページ目として位置を数える
  const currentMonth = current.month === "year-end" ? 14 : current.month;
  const index = current.year * monthCount + (currentMonth - 1) + delta;
  const year = Math.floor(index / monthCount);
  const month = index - year * monthCount + 1;
  if (basis === "solar") return { year, month, day: 15 };
  if (month === 14) return etrianToSolar({ year, month: "year-end", day: 1 });
  return etrianToSolar({ year, month: month as EtrianMonth, day: 14 });
}

/**
 * 世界樹歴の月名の漢字部分の読みを返す。
 *
 * - ルビ表示で使う。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns 漢字部分の読み (かな)
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthReading(month: EtrianMonth): string {
  return etrianMonthEntry(month).reading;
}

export type EtrianMonthDefinition = {
  month: EtrianMonth;
  name: string;
  reading: string;
  englishName: string;
  days: number;
};

// 静的な定義なので一度だけ作り、再描画のたびに作り直さない
const ETRIAN_MONTH_DEFINITIONS: readonly EtrianMonthDefinition[] =
  ETRIAN_MONTHS.map((entry) => ({
    month: entry.month,
    name: entry.name,
    reading: entry.reading,
    englishName: entry.englishName,
    days: entry.month === "year-end" ? 1 : 28,
  }));

/**
 * 世界樹歴の月と鬼乎ノ日の定義を順に返す。
 *
 * - 「このアプリについて」の月表で使う。
 * - 名前・読み・英名の正本を暦の定義に置き、表示側で写さない。
 *
 * @returns 皇帝ノ月から鬼乎ノ日までの定義
 */
export function etrianMonthDefinitions(): readonly EtrianMonthDefinition[] {
  return ETRIAN_MONTH_DEFINITIONS;
}

/**
 * 日付セルにホバーしたときの背景色クラスを返す。
 *
 * - アクセント色を薄めた色にする。
 * - 鬼乎ノ日は `E6` トーンのくすんだピンク系になる。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns Tailwind のホバー背景色クラス名
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthHoverBackgroundClass(month: EtrianMonth): string {
  return etrianMonthEntry(month).hoverBackgroundClass;
}

/**
 * 今日の月のテーマ色を返す。
 *
 * - ページ地、格子、切り替え UI、操作ボタンで使う色を月ごとに返す。
 * - 色の正確な値はあしらいとして扱い、月ごとに変わることだけを約束にする。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns テーマ色
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthTheme(month: EtrianMonth) {
  return etrianMonthEntry(month).theme;
}
