import * as Updates from "expo-updates";
import { closeDiary } from "./diary";

/** 瀏覽器預覽和開發時沒有線上更新 */
export const updatesAvailable = Updates.isEnabled;

/** 目前這份內容發布的時間 */
export const publishedAt = Updates.createdAt?.toISOString();

/** 有新版時下載好並回傳 true；要重新開啟才會換上 */
export async function downloadUpdate(): Promise<boolean> {
  const { isAvailable } = await Updates.checkForUpdateAsync();
  if (!isAvailable) return false;
  return (await Updates.fetchUpdateAsync()).isNew;
}

export async function restart() {
  await closeDiary();
  await Updates.reloadAsync();
}
