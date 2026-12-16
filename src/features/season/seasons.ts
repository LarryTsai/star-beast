export type SeasonId = "christmas" | "halloween";

interface Season {
  id: SeasonId;
  /** 月-日，頭尾都算；不支援跨年 */
  from: `${number}-${number}`;
  to: `${number}-${number}`;
}

/** 節日期間；要改日期只改這裡。月和日都寫兩位數 */
export const SEASONS: readonly Season[] = [
  { id: "halloween", from: "10-15", to: "10-31" },
  { id: "christmas", from: "12-01", to: "12-26" },
];

const twoDigits = (n: number) => String(n).padStart(2, "0");

/** 依裝置當地日期判斷，不是節日時回傳 undefined */
export function seasonOn(date: Date): SeasonId | undefined {
  const today = `${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
  return SEASONS.find(({ from, to }) => from <= today && today <= to)?.id;
}
